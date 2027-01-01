export const ARTWORK_EXTRACTION_CONCURRENCY = 2;
export const ARTWORK_REQUEST_CACHE_LIMIT = 600;
export const ARTWORK_DETAILS_CACHE_LIMIT = 200;
export const ARTWORK_PRELOADED_TRACK_LIMIT = 64;
export const ARTWORK_BACKDROP_BLUR_RADIUS = 28;
export const ARTWORK_BACKDROP_OPACITY = 0.62;

export const LIBRARY_ARTWORK_FALLBACKS = [
  require("../../../../assets/images/library-artwork/wave-0.png"),
  require("../../../../assets/images/library-artwork/wave-1.png"),
  require("../../../../assets/images/library-artwork/wave-2.png"),
  require("../../../../assets/images/library-artwork/wave-3.png"),
  require("../../../../assets/images/library-artwork/wave-4.png"),
  require("../../../../assets/images/library-artwork/wave-5.png"),
  require("../../../../assets/images/library-artwork/wave-6.png"),
  require("../../../../assets/images/library-artwork/wave-7.png"),
  require("../../../../assets/images/library-artwork/wave-8.png"),
  require("../../../../assets/images/library-artwork/wave-9.png"),
  require("../../../../assets/images/library-artwork/wave-10.png"),
  require("../../../../assets/images/library-artwork/wave-11.png"),
] as const;
