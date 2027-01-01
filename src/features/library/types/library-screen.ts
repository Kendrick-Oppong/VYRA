import type { AudioLibraryPermission, LibraryTrack } from "../types";

export type LibraryFilter = "all" | "device" | "imported";
export type LibrarySheetType = "sections" | "actions" | "filters" | null;

export type DeviceLibraryScreenData = {
  permission: AudioLibraryPermission | undefined;
  isPermissionLoading: boolean;
  permissionErrorMessage: string | null;
  isRequestingPermission: boolean;
  isOpeningSettings: boolean;
  onRequestAccess: () => void;
  onRetryPermission: () => void;
  onOpenSettings: () => void;
  deviceTracksErrorMessage: string | null;
  onRetryDeviceTracks: () => void;
  hasMoreDeviceTracks: boolean;
  isLoadingMoreDeviceTracks: boolean;
  onLoadMoreDeviceTracks: () => void;
};

export type LibraryScreenProps = {
  tracks: LibraryTrack[];
  importedFileCount: number;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  importedFilesErrorMessage: string | null;
  onRetryImportedFiles: () => void;
  onRefresh: () => void;
  emptyDescription?: string;
  deviceLibrary?: DeviceLibraryScreenData;
};
