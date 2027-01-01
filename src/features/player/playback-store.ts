import { create } from "zustand";
import type { CurrentTrack } from "./playback-types";

type PlaybackStatus = {
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  errorMessage: string | null;
};

type PlaybackStore = PlaybackStatus & {
  currentTrack: CurrentTrack | null;
  requestedTrackId: string | null;
  errorTrackId: string | null;
  requestTrack: (trackId: string) => void;
  setCurrentTrack: (track: CurrentTrack) => void;
  completeTrackRequest: (trackId: string) => void;
  failTrackRequest: (trackId: string, message: string) => void;
  cancelTrackRequest: () => void;
  setPlaybackStatus: (status: PlaybackStatus) => void;
  setPlaybackError: (trackId: string, message: string) => void;
  clearPlaybackError: () => void;
};

export const usePlaybackStore = create<PlaybackStore>((set) => ({
  currentTrack: null,
  requestedTrackId: null,
  errorTrackId: null,
  isPlaying: false,
  isBuffering: false,
  currentTime: 0,
  duration: 0,
  errorMessage: null,
  requestTrack: (requestedTrackId) =>
    set({ requestedTrackId, errorTrackId: null, errorMessage: null }),
  setCurrentTrack: (currentTrack) =>
    set({
      currentTrack,
      isPlaying: false,
      isBuffering: true,
      currentTime: 0,
      duration: 0,
      errorTrackId: null,
      errorMessage: null,
    }),
  completeTrackRequest: (trackId) =>
    set((state) =>
      state.requestedTrackId === trackId ? { requestedTrackId: null } : state,
    ),
  failTrackRequest: (trackId, errorMessage) =>
    set((state) =>
      state.requestedTrackId === trackId
        ? {
            requestedTrackId: null,
            errorTrackId: trackId,
            errorMessage,
          }
        : state,
    ),
  cancelTrackRequest: () =>
    set({ requestedTrackId: null, errorTrackId: null, errorMessage: null }),
  setPlaybackStatus: (status) =>
    set((state) => ({
      ...status,
      ...(status.errorMessage
        ? {
            errorTrackId: state.currentTrack?.id ?? null,
          }
        : { errorTrackId: state.errorTrackId }),
      errorMessage: status.errorMessage ?? state.errorMessage,
    })),
  setPlaybackError: (errorTrackId, errorMessage) =>
    set({ errorTrackId, errorMessage, isPlaying: false, isBuffering: false }),
  clearPlaybackError: () =>
    set({ errorTrackId: null, errorMessage: null }),
}));
