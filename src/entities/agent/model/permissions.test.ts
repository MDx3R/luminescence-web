import { describe, expect, it } from "vitest";

import {
  CANONICAL_PERMISSIONS,
  countEnabledPermissions,
  createDefaultPermissionPolicy,
  describeEnabledPermissions,
  isPermissionId,
  isPermissionModeAllowed,
  normalizePermissionMode,
  resolveSessionPermissions,
} from "./permissions";

describe("entities/agent permissions", () => {
  it("defines the exact 6 canonical permissions from luminescence-design@97e716f", () => {
    expect(CANONICAL_PERMISSIONS.map((p) => p.id)).toEqual([
      "search",
      "web",
      "edit",
      "create",
      "del",
      "code",
    ]);
    expect(CANONICAL_PERMISSIONS.map((p) => p.label)).toEqual([
      "Поиск по источникам",
      "Поиск в интернете",
      "Правка документов",
      "Создание документов",
      "Удаление документов",
      "Выполнение кода и расчётов",
    ]);
    expect(isPermissionId("search")).toBe(true);
    expect(isPermissionId("unknown")).toBe(false);
  });

  it("enforces mode constraints for search/edit (no ask) and del (no always)", () => {
    expect(isPermissionModeAllowed("search", "ask")).toBe(false);
    expect(normalizePermissionMode("search", "ask")).toBe("always");

    expect(isPermissionModeAllowed("edit", "ask")).toBe(false);
    expect(normalizePermissionMode("edit", "ask")).toBe("always");
    expect(normalizePermissionMode("edit", "no")).toBe("no");

    expect(isPermissionModeAllowed("del", "always")).toBe(false);
    expect(normalizePermissionMode("del", "always")).toBe("ask");
    expect(normalizePermissionMode("del", "no")).toBe("no");
  });

  it("applies session-level temporary overrides without mutating base policy", () => {
    const base = createDefaultPermissionPolicy({
      search: "always",
      web: "no",
      del: "no",
      code: "no",
    });

    const effective = resolveSessionPermissions(base, {
      web: "always",
      del: "always",
      code: "ask",
    });

    expect(base.web).toBe("no");
    expect(effective.web).toBe("always");
    // Удаление документов никогда не переходит в always даже в сессии.
    expect(effective.del).toBe("ask");
    expect(effective.code).toBe("ask");
  });

  it("counts and describes enabled permissions", () => {
    const policy = createDefaultPermissionPolicy({
      search: "always",
      web: "ask",
      edit: "ask",
      create: "ask",
      del: "no",
      code: "no",
    });

    expect(countEnabledPermissions(policy)).toBe(4);
    expect(describeEnabledPermissions(policy)).toBe(
      "Поиск по источникам, Интернет, Правка документов, Создание документов"
    );
  });
});
