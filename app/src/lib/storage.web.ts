// Web preview: the browser's localStorage (expo-sqlite needs extra wasm setup on web).
function local(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export const storage = {
  getItem: async (key: string) => local()?.getItem(key) ?? null,
  setItem: async (key: string, value: string) => local()?.setItem(key, value),
  removeItem: async (key: string) => local()?.removeItem(key),
};
