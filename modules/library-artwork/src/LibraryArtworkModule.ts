import { requireOptionalNativeModule } from "expo";

type LibraryArtworkNativeModule = {
  getArtworkUriAsync(uri: string): Promise<string | null>;
};

export const libraryArtworkNativeModule =
  requireOptionalNativeModule<LibraryArtworkNativeModule>("LibraryArtwork");
