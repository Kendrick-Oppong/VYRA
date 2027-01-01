export const LIBRARY_PAGE_SIZE = 200;

export const LIBRARY_SECTIONS = [
  { id: "all", label: "Songs" },
  { id: "device", label: "On device" },
  { id: "imported", label: "Added files" },
  { id: "folders", label: "Folders" },
] as const;

export const LIBRARY_ERROR_MESSAGES = {
  permission: "Audio library access failed. Try again.",
  import:
    "VYRA couldn't import the selected audio. Check that the file is available and try again.",
} as const;
