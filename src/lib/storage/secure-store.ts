import AsyncStorage from "@react-native-async-storage/async-storage";

export type KeyValueStorage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

type SecureStoreModule = typeof import("expo-secure-store");

const nativeRuntime = typeof navigator !== "undefined" && navigator.product === "ReactNative";
const testRuntime = process.env.NODE_ENV === "test";

let secureStoreModulePromise: Promise<SecureStoreModule> | null = null;
let storageAdapterPromise: Promise<KeyValueStorage> | null = null;

async function getNativeSecureStore(): Promise<SecureStoreModule | null> {
  if (!nativeRuntime || testRuntime) {
    return null;
  }

  try {
    if (!secureStoreModulePromise) {
      secureStoreModulePromise = import("expo-secure-store");
    }

    const module = await secureStoreModulePromise;
    if (await module.isAvailableAsync()) {
      return module;
    }
  } catch {
    return null;
  }

  return null;
}

export async function getKeyValueStorage(): Promise<KeyValueStorage> {
  if (storageAdapterPromise) {
    return storageAdapterPromise;
  }

  storageAdapterPromise = (async () => {
    const secureStore = await getNativeSecureStore();

    if (secureStore) {
      return {
        getItem: (key) => secureStore.getItemAsync(key),
        setItem: (key, value) => secureStore.setItemAsync(key, value),
        removeItem: (key) => secureStore.deleteItemAsync(key),
      };
    }

    return {
      getItem: (key) => AsyncStorage.getItem(key),
      setItem: (key, value) => AsyncStorage.setItem(key, value),
      removeItem: (key) => AsyncStorage.removeItem(key),
    };
  })();

  return storageAdapterPromise;
}

export type SerializedStorage<T> = {
  read: () => Promise<T | null>;
  write: (value: T) => Promise<void>;
  clear: () => Promise<void>;
};

export function createSecureSessionStorage<T extends object>(key: string): SerializedStorage<T> {
  return {
    async read() {
      const storage = await getKeyValueStorage();
      const storedValue = await storage.getItem(key);

      if (!storedValue) {
        return null;
      }

      try {
        return JSON.parse(storedValue) as T;
      } catch {
        await storage.removeItem(key);
        return null;
      }
    },
    async write(value) {
      const storage = await getKeyValueStorage();
      await storage.setItem(key, JSON.stringify(value));
    },
    async clear() {
      const storage = await getKeyValueStorage();
      await storage.removeItem(key);
    },
  };
}
