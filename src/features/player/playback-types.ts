export type PlayableTrack = {
  id: string;
  title: string;
  subtitle: string;
  resolveUri: () => Promise<string>;
};

export type CurrentTrack = Omit<PlayableTrack, "resolveUri">;
