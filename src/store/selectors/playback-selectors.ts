import type { AppStore } from "../types";

export const selectCurrentTrack = (state: AppStore) => state.currentTrack;
export const selectHasCurrentTrack = (state: AppStore) =>
  state.currentTrack !== null;
export const selectPlaybackProgress = (state: AppStore) => ({
  currentTime: state.currentTime,
  duration: state.duration,
});
export const selectMiniPlayerState = (state: AppStore) => ({
  track: state.currentTrack,
  playing: state.isPlaying,
  buffering: state.isBuffering,
  hasNext: state.hasNextTrack,
});
export const selectPlaybackRow = (trackId: string) => (state: AppStore) => {
  const isCurrentTrack = state.currentTrack?.id === trackId;
  return {
    isCurrentTrack,
    isPlaying: isCurrentTrack && state.isPlaying,
    isLoading:
      state.requestedTrackId === trackId ||
      (isCurrentTrack && state.isBuffering),
    errorMessage: state.errorTrackId === trackId ? state.errorMessage : null,
  };
};
