import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createFavoritesSlice } from "./slices/favorites-slice";
import { createPlaybackSlice } from "./slices/playback-slice";
import { favoritesStorage } from "./storage";
import type { AppStore } from "./types";
import * as selectors from "./selectors";
import { migrateFavorites } from "./utils/favorites-migration";

export const useAppStore = create<AppStore>()(
  persist(
    (...args) => ({
      ...createPlaybackSlice(...args),
      ...createFavoritesSlice(...args),
    }),
    {
      name: "vyra-favorites",
      storage: createJSONStorage(() => favoritesStorage),
      version: 1,
      partialize: (state) => ({ favoriteIds: state.favoriteIds }),
      migrate: migrateFavorites,
      merge: (persistedState, currentState) => {
        const migrated = migrateFavorites(persistedState);
        return {
          ...currentState,
          ...(!currentState.favoritesDirty ? migrated : {}),
          favoritesHydrated: true,
          favoritesDirty: false,
        };
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.error("Could not restore favorites.", error);
          if (!useAppStore.getState().favoritesDirty) return;
        }
        useAppStore.setState({
          favoritesHydrated: true,
          favoritesDirty: false,
        });
      },
    },
  ),
);

export const appStore = useAppStore;
export { selectors };
export * from "./selectors";
export type { AppStore, FavoritesSlice, PlaybackSlice, PlaybackStatus } from "./types";
