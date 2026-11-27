// Phones: small key-value store backed by SQLite (survives app restarts).
import Storage from 'expo-sqlite/kv-store';

export const storage = {
  getItem: (key: string) => Storage.getItem(key),
  setItem: (key: string, value: string) => Storage.setItem(key, value),
  removeItem: (key: string) => Storage.removeItem(key).then(() => undefined),
};
