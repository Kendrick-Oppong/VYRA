import type { StateCreator } from "zustand";
import type { AppStore, FavoritesSlice } from "../types";

export const createFavoritesSlice: StateCreator<
  AppStore,
  [],
  [],
  FavoritesSlice
> = (set) => ({
  favoriteIds: [],
  favoritesHydrated: false,
  favoritesDirty: false,
  toggleFavorite: (id) =>
    set((state) => ({
      favoriteIds: state.favoriteIds.includes(id)
        ? state.favoriteIds.filter((favoriteId) => favoriteId !== id)
        : [...state.favoriteIds, id],
      favoritesDirty: true,
    })),
});
