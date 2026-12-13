import { QueryClient, queryOptions } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { removeFromCachedList } from "@/shared/api/cached-list";

const listQuery = queryOptions({
  queryKey: ["items"],
  queryFn: () => Promise.resolve([{ id: "a" }, { id: "b" }, { id: "c" }]),
});

function clientWithItems() {
  const queryClient = new QueryClient();
  queryClient.setQueryData(listQuery.queryKey, [
    { id: "a" },
    { id: "b" },
    { id: "c" },
  ]);
  return queryClient;
}

function ids(queryClient: QueryClient) {
  return queryClient.getQueryData(listQuery.queryKey)?.map((item) => item.id);
}

describe("removeFromCachedList", () => {
  it("removes the item and puts it back at its index", () => {
    const queryClient = clientWithItems();
    const restore = removeFromCachedList(queryClient, listQuery.queryKey, "b");
    expect(ids(queryClient)).toEqual(["a", "c"]);
    restore?.();
    expect(ids(queryClient)).toEqual(["a", "b", "c"]);
  });

  it("returns null when the item is not in the list", () => {
    const queryClient = clientWithItems();
    expect(
      removeFromCachedList(queryClient, listQuery.queryKey, "missing")
    ).toBeNull();
    expect(ids(queryClient)).toEqual(["a", "b", "c"]);
  });
});
