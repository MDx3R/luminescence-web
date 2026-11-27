export function usePathname(): string {
  return (globalThis as { __storyPath?: string }).__storyPath ?? "/";
}

export function useRouter() {
  return {
    push() {},
    replace() {},
    back() {},
    prefetch() {},
  };
}
