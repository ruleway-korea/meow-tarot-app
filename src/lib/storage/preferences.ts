import { getKeyValueStorage } from "./secure-store";

export async function getPreference(key: string): Promise<string | null> {
  const storage = await getKeyValueStorage();
  return storage.getItem(key);
}

export async function setPreference(key: string, value: string): Promise<void> {
  const storage = await getKeyValueStorage();
  await storage.setItem(key, value);
}

export async function removePreference(key: string): Promise<void> {
  const storage = await getKeyValueStorage();
  await storage.removeItem(key);
}
