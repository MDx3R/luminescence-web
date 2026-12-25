import { describe, expect, it } from "vitest";

import { authQueries, DEMO_ACCOUNT } from "@/entities/account";

describe("authQueries", () => {
  it("seeds an authenticated MVP demo session", async () => {
    const options = authQueries.session();
    const fn = options.queryFn;
    expect(typeof fn).toBe("function");
    if (typeof fn !== "function") return;
    const session = await fn({
      queryKey: options.queryKey,
      signal: new AbortController().signal,
      meta: undefined,
      client: {} as never,
    });
    expect(session).toEqual({
      authenticated: true,
      name: DEMO_ACCOUNT.name,
      email: "dmitry@university.ru",
    });
  });
});
