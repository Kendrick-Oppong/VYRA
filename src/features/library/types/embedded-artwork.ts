export type EmbeddedArtwork = {
  bytes: Uint8Array;
  extension: "jpg" | "png" | "webp";
};

export type ArtworkReader = {
  size: number;
  read: (offset: number, length: number) => Promise<Uint8Array>;
};
