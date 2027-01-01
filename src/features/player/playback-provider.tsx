import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import { createContext, use, useCallback, useEffect, useMemo, useRef } from "react";
import type { PropsWithChildren } from "react";
import { PLAYBACK_ERROR_MESSAGES } from "./constants";
import { usePlaybackStore } from "./playback-store";
import type { PlayableTrack } from "./playback-types";

type PlaybackActions = {
  playTrack: (track: PlayableTrack) => Promise<void>;
  togglePlayback: () => Promise<void>;
};

const PlaybackActionsContext = createContext<PlaybackActions | null>(null);

function PlaybackStatusBridge({
  player,
}: {
  player: ReturnType<typeof useAudioPlayer>;
}) {
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    usePlaybackStore.getState().setPlaybackStatus({
      isPlaying: status.playing,
      isBuffering: status.isBuffering,
      currentTime: status.currentTime,
      duration: status.duration,
      errorMessage: status.error ? PLAYBACK_ERROR_MESSAGES.play : null,
    });
  }, [status]);

  return null;
}

export function PlaybackProvider({ children }: PropsWithChildren) {
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const requestId = useRef(0);

  const playTrack = useCallback(
    async (track: PlayableTrack) => {
      const nextRequestId = ++requestId.current;
      const { requestTrack, setCurrentTrack, completeTrackRequest, failTrackRequest } =
        usePlaybackStore.getState();
      const { resolveUri, ...currentTrack } = track;

      requestTrack(track.id);

      try {
        const uri = await resolveUri();
        if (nextRequestId !== requestId.current) return;
        if (!uri) throw new Error("The selected audio file has no URI.");

        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          interruptionMode: "doNotMix",
        });
        if (nextRequestId !== requestId.current) return;

        player.pause();
        player.replace({ uri });
        setCurrentTrack(currentTrack);
        player.setActiveForLockScreen(
          true,
          { title: track.title },
          {
            showNextTrack: false,
            showPreviousTrack: false,
            showSeekBackward: false,
            showSeekForward: false,
          },
        );
        player.play();
      } catch (error) {
        if (nextRequestId !== requestId.current) return;

        console.error("Audio playback failed", error);
        failTrackRequest(track.id, PLAYBACK_ERROR_MESSAGES.play);
      } finally {
        if (nextRequestId === requestId.current) {
          completeTrackRequest(track.id);
        }
      }
    },
    [player],
  );

  const togglePlayback = useCallback(async () => {
    const state = usePlaybackStore.getState();
    if (!state.currentTrack) return;

    if (state.requestedTrackId) {
      requestId.current += 1;
      state.cancelTrackRequest();
    }

    try {
      if (player.playing) {
        player.pause();
        return;
      }

      state.clearPlaybackError();
      if (player.duration > 0 && player.currentTime >= player.duration) {
        await player.seekTo(0);
      }
      player.play();
    } catch (error) {
      console.error("Audio playback control failed", error);
      usePlaybackStore
        .getState()
        .setPlaybackError(
          state.currentTrack.id,
          PLAYBACK_ERROR_MESSAGES.resume,
        );
    }
  }, [player]);

  const actions = useMemo(
    () => ({ playTrack, togglePlayback }),
    [playTrack, togglePlayback],
  );

  return (
    <PlaybackActionsContext.Provider value={actions}>
      <PlaybackStatusBridge player={player} />
      {children}
    </PlaybackActionsContext.Provider>
  );
}

export function usePlaybackActions() {
  const actions = use(PlaybackActionsContext);
  if (!actions) {
    throw new Error("usePlaybackActions must be used inside PlaybackProvider.");
  }

  return actions;
}
