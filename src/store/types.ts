import type { CurrentTrack } from "@/features/player/playback-types";

export type PlaybackStatus = {
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  errorMessage: string | null;
};

export type PlaybackSlice = PlaybackStatus & {
  currentTrack: CurrentTrack | null;
  hasNextTrack: boolean;
  requestedTrackId: string | null;
  errorTrackId: string | null;
  requestTrack: (trackId: string) => void;
  setCurrentTrack: (track: CurrentTrack, hasNextTrack: boolean) => void;
  completeTrackRequest: (trackId: string) => void;
  failTrackRequest: (trackId: string, message: string) => void;
  cancelTrackRequest: () => void;
  setPlaybackStatus: (status: PlaybackStatus) => void;
  setPlaybackError: (trackId: string, message: string) => void;
  clearPlaybackError: () => void;
};

export type FavoritesSlice = {
  favoriteIds: string[];
  favoritesHydrated: boolean;
  favoritesDirty: boolean;
  toggleFavorite: (id: string) => void;
};

export type AppStore = PlaybackSlice & FavoritesSlice;
