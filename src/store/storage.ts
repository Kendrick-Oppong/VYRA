import { File, Paths } from "expo-file-system";
import type { StateStorage } from "zustand/middleware";

let pendingWrite: Promise<void> = Promise.resolve();
let storedValue: string | null = null;
let scheduledValue: string | null = null;
let hydrated = false;
const favoritesFile = () => new File(Paths.document, "vyra-favorites.json");

export const favoritesStorage: StateStorage = {
  async getItem() {
    try {
      const file = favoritesFile();
      storedValue = file.exists ? await file.text() : null;
      scheduledValue = storedValue;
      return storedValue;
    } finally {
      hydrated = true;
    }
  },
  setItem(_name, value) {
    if (!hydrated) return Promise.resolve();
    if (value === scheduledValue) return pendingWrite;
    scheduledValue = value;
    const write = pendingWrite.then(async () => {
      if (value === storedValue) return;
      await favoritesFile().write(value);
      storedValue = value;
    }).catch((error: unknown) => {
      if (scheduledValue === value) scheduledValue = storedValue;
      console.error("Could not persist favorites.", error);
      throw error;
    });
    pendingWrite = write.catch(() => undefined);
    return write;
  },
  async removeItem() {
    await pendingWrite;
    const file = favoritesFile();
    if (file.exists) file.delete();
    storedValue = null;
    scheduledValue = null;
  },
};
