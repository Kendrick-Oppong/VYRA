import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import { createContext, use, useCallback, useEffect, useMemo, useRef } from "react";
import type { PropsWithChildren } from "react";
import { useAppStore } from "@/store";
import { PLAYBACK_ERROR_MESSAGES } from "./constants";
import type { PlayableTrack } from "./playback-types";

type PlaybackActions = {
  playTrack: (track: PlayableTrack, queue?: readonly PlayableTrack[]) => Promise<void>;
  togglePlayback: () => Promise<void>;
  skipNext: () => Promise<void>;
  seekTo: (seconds: number) => Promise<void>;
};

const PlaybackActionsContext = createContext<PlaybackActions | null>(null);

function PlaybackStatusBridge({
  player,
}: {
  player: ReturnType<typeof useAudioPlayer>;
}) {
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    useAppStore.getState().setPlaybackStatus({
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
  const queueRef = useRef<readonly PlayableTrack[]>([]);

  const playTrack = useCallback(
    async (track: PlayableTrack, queue?: readonly PlayableTrack[]) => {
      const nextRequestId = ++requestId.current;
      const { requestTrack, setCurrentTrack, completeTrackRequest, failTrackRequest } =
        useAppStore.getState();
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
        queueRef.current = queue ?? [track];
        const index = queueRef.current.findIndex((item) => item.id === track.id);
        setCurrentTrack(currentTrack, index >= 0 && index < queueRef.current.length - 1);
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
    const state = useAppStore.getState();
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
      useAppStore
        .getState()
        .setPlaybackError(
          state.currentTrack.id,
          PLAYBACK_ERROR_MESSAGES.resume,
        );
    }
  }, [player]);

  const skipNext = useCallback(async () => {
    const state = useAppStore.getState();
    if (!state.currentTrack || state.requestedTrackId) return;
    const index = queueRef.current.findIndex((track) => track.id === state.currentTrack?.id);
    const next = index >= 0 ? queueRef.current[index + 1] : undefined;
    if (next) await playTrack(next, queueRef.current);
  }, [playTrack]);

  const seekTo = useCallback(async (seconds: number) => {
    const state = useAppStore.getState();
    if (!state.currentTrack || !Number.isFinite(seconds) || player.duration <= 0) return;
    try {
      await player.seekTo(Math.max(0, Math.min(seconds, player.duration)));
    } catch (error) {
      console.error("Audio seek failed", error);
    }
  }, [player]);

  const actions = useMemo(
    () => ({ playTrack, togglePlayback, skipNext, seekTo }),
    [playTrack, togglePlayback, skipNext, seekTo],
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
