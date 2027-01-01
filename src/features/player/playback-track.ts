import type { PlayableTrack } from "./playback-types";

export function createPlayableTrack({
  id,
  title,
  subtitle,
  uri,
}: {
  id: string;
  title: string;
  subtitle: string;
  uri: string;
}): PlayableTrack {
  return {
    id,
    title,
    subtitle,
    resolveUri: () => Promise.resolve(uri),
  };
}
