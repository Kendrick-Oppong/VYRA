export type ArtworkSource =
  | { type: "uri"; uri: string }
  | { type: "device-asset"; assetId: string };

export type PlayableTrack = {
  id: string;
  title: string;
  subtitle: string;
  artworkSource?: ArtworkSource;
  resolveUri: () => Promise<string>;
};

export type CurrentTrack = Omit<PlayableTrack, "resolveUri">;
