import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const DS_REPO_URL = "https://github.com/MDx3R/luminescence-design.git";
const MATRIX_COMPONENTS = new Set(["Icon", "Tile"]);
const SHA_RE = /^[0-9a-f]{40}$/;

function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

function parseArgs(argv) {
  const opts = {
    check: false,
    allMissing: false,
    strictComponents: false,
    add: [],
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--check") {
      opts.check = true;
    } else if (arg === "--all-missing") {
      opts.allMissing = true;
    } else if (arg === "--strict-components") {
      opts.strictComponents = true;
    } else if (arg === "--add") {
      const name = argv[++i];
      if (!name || name.startsWith("--")) {
        throw new Error("--add requires a component name");
      }
      opts.add.push(name);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function git(gitDir, args, encoding = "utf8") {
  return execFileSync("git", ["-C", gitDir, ...args], {
    encoding,
    maxBuffer: 64 * 1024 * 1024,
  });
}

function hasCommit(gitDir, sha) {
  try {
    execFileSync("git", ["-C", gitDir, "cat-file", "-e", `${sha}^{commit}`], {
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
}

function resolveGitDir(rootDir, sha) {
  const envDir = process.env.LUMINESCENCE_DESIGN_GIT_DIR;
  if (envDir) {
    const resolved = path.resolve(rootDir, envDir);
    if (!hasCommit(resolved, sha)) {
      throw new Error(
        `LUMINESCENCE_DESIGN_GIT_DIR (${resolved}) does not contain commit ${sha}`
      );
    }
    return resolved;
  }

  const cacheDir = path.join(rootDir, ".git", "ds-cache");
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
    execFileSync("git", ["init", "--bare", cacheDir], { stdio: "inherit" });
  }
  if (!hasCommit(cacheDir, sha)) {
    try {
      execFileSync(
        "git",
        ["-C", cacheDir, "fetch", "--depth", "1", DS_REPO_URL, sha],
        { stdio: "inherit" }
      );
    } catch {
      execFileSync("git", ["-C", cacheDir, "fetch", DS_REPO_URL, sha], {
        stdio: "inherit",
      });
    }
  }
  if (!hasCommit(cacheDir, sha)) {
    throw new Error(`Failed to fetch commit ${sha} from ${DS_REPO_URL}`);
  }
  return cacheDir;
}

function listDsShots(gitDir, sha) {
  const raw = git(gitDir, ["ls-tree", "-r", "-z", sha, "--", "shots/"]);
  const artboards = new Map();
  const components = new Map();

  for (const entry of raw.split("\0")) {
    if (!entry) continue;
    const tabIdx = entry.indexOf("\t");
    if (tabIdx === -1) continue;
    const meta = entry.slice(0, tabIdx).split(" ");
    const blobSha = meta[2];
    const relPath = entry.slice(tabIdx + 1);
    if (!relPath.endsWith(".png")) continue;

    if (relPath.startsWith("shots/artboards/")) {
      const file = relPath.slice("shots/artboards/".length);
      if (!file.includes("/")) {
        artboards.set(file, blobSha);
      }
    } else if (relPath.startsWith("shots/components/")) {
      const rest = relPath.slice("shots/components/".length);
      const parts = rest.split("/");
      if (parts.length === 2) {
        const [compName, fileName] = parts;
        if (!components.has(compName)) {
          components.set(compName, new Map());
        }
        components.get(compName).set(fileName, blobSha);
      }
    }
  }

  return { artboards, components };
}

function readBlob(gitDir, blobSha) {
  return git(gitDir, ["cat-file", "blob", blobSha], "buffer");
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const rootDir = process.cwd();
  const versionPath = path.join(rootDir, "design-system.version");
  if (!fs.existsSync(versionPath)) {
    throw new Error("design-system.version not found");
  }

  const sha = fs.readFileSync(versionPath, "utf8").trim();
  if (!SHA_RE.test(sha)) {
    throw new Error(
      `design-system.version must be a 40-char lowercase hex git SHA, got: "${sha}"`
    );
  }

  const gitDir = resolveGitDir(rootDir, sha);
  const { artboards, components } = listDsShots(gitDir, sha);

  const errors = [];
  let updated = 0;
  let derivedCount = 0;

  // 1. Artboards sync
  const artboardsDir = path.join(rootDir, "tests", "artboards");
  if (!opts.check) {
    fs.mkdirSync(artboardsDir, { recursive: true });
  }
  for (const [fileName, blobSha] of artboards) {
    const dest = path.join(artboardsDir, fileName);
    const dsBuf = readBlob(gitDir, blobSha);
    const dsHash = sha256(dsBuf);
    const exists = fs.existsSync(dest);
    const localHash = exists ? sha256(fs.readFileSync(dest)) : null;

    if (localHash !== dsHash) {
      if (opts.check) {
        errors.push(
          `[artboard] ${fileName}: ${exists ? "SHA mismatch" : "missing"}`
        );
      } else {
        fs.writeFileSync(dest, dsBuf);
        updated++;
      }
    }
  }

  // 2. Components overlay sync
  const baselinesDir = path.join(rootDir, ".storybook", "baselines");
  const existingFolders = fs.existsSync(baselinesDir)
    ? fs
        .readdirSync(baselinesDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    : [];

  const targetFolders = new Set(existingFolders);
  for (const name of opts.add) {
    if (!components.has(name)) {
      throw new Error(
        `Component "${name}" not found in luminescence-design shots/components/`
      );
    }
    targetFolders.add(name);
  }
  if (opts.allMissing) {
    for (const name of components.keys()) {
      targetFolders.add(name);
    }
  }

  for (const compName of [...targetFolders].sort()) {
    const compDir = path.join(baselinesDir, compName);
    const dsShots = components.get(compName) ?? new Map();
    const localFiles = fs.existsSync(compDir)
      ? fs.readdirSync(compDir).filter((f) => f.endsWith(".png"))
      : [];

    if (!opts.check && !fs.existsSync(compDir)) {
      fs.mkdirSync(compDir, { recursive: true });
    }

    // Check/update existing local PNGs
    for (const fileName of localFiles) {
      const localPath = path.join(compDir, fileName);
      if (dsShots.has(fileName)) {
        const dsBuf = readBlob(gitDir, dsShots.get(fileName));
        const dsHash = sha256(dsBuf);
        const localHash = sha256(fs.readFileSync(localPath));
        if (localHash !== dsHash) {
          if (opts.check) {
            errors.push(`[component] ${compName}/${fileName}: SHA mismatch`);
          } else {
            fs.writeFileSync(localPath, dsBuf);
            updated++;
          }
        }
      } else {
        derivedCount++;
        console.log(`[derived] ${compName}/${fileName}`);
      }
    }

    // Non-matrix onboarded folders: copy new DS shots
    if (!MATRIX_COMPONENTS.has(compName)) {
      const localSet = new Set(localFiles);
      for (const [fileName, blobSha] of dsShots) {
        if (!localSet.has(fileName)) {
          if (opts.check) {
            errors.push(
              `[component] ${compName}/${fileName}: missing non-matrix DS shot`
            );
          } else {
            const dsBuf = readBlob(gitDir, blobSha);
            fs.writeFileSync(path.join(compDir, fileName), dsBuf);
            updated++;
          }
        }
      }
    }
  }

  const remaining = [...components.keys()].filter(
    (name) => !targetFolders.has(name)
  );
  if (remaining.length > 0) {
    const msg = `Remaining un-onboarded DS components (${remaining.length}): ${remaining.join(", ")}`;
    if (opts.strictComponents) {
      errors.push(msg);
    } else {
      console.log(msg);
    }
  }

  if (errors.length > 0) {
    for (const err of errors) {
      console.error(`ERROR: ${err}`);
    }
    process.exit(1);
  }

  console.log(
    opts.check
      ? `ds:check passed (${artboards.size} artboards, ${targetFolders.size} components, ${derivedCount} derived).`
      : `ds:sync complete (${updated} files written, ${derivedCount} derived untouched).`
  );
}

main();
