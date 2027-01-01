import type { StateCreator } from "zustand";
import type { AppStore, PlaybackSlice } from "../types";

export const createPlaybackSlice: StateCreator<
  AppStore,
  [],
  [],
  PlaybackSlice
> = (set) => ({
  currentTrack: null,
  hasNextTrack: false,
  requestedTrackId: null,
  errorTrackId: null,
  isPlaying: false,
  isBuffering: false,
  currentTime: 0,
  duration: 0,
  errorMessage: null,
  requestTrack: (requestedTrackId) =>
    set({ requestedTrackId, errorTrackId: null, errorMessage: null }),
  setCurrentTrack: (currentTrack, hasNextTrack) =>
    set({
      currentTrack,
      hasNextTrack,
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
});
