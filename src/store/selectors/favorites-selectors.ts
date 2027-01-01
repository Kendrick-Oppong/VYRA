import type { AppStore } from "../types";

export const selectFavoriteIds = (state: AppStore) => state.favoriteIds;
export const selectFavoritesHydrated = (state: AppStore) =>
  state.favoritesHydrated;
export const selectIsFavorite = (trackId?: string | null) => (state: AppStore) =>
  !!trackId && state.favoriteIds.includes(trackId);
export const selectToggleFavorite = (state: AppStore) => state.toggleFavorite;
