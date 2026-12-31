import Ionicons from "@expo/vector-icons/Ionicons";
import * as Linking from "expo-linking";
import * as MediaLibrary from "expo-media-library";
import * as LegacyMediaLibrary from "expo-media-library/legacy";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import { AudioFileImportButton } from "./audio-file-import-button";
import { AudioFileRow } from "./audio-file-row";
import type { LibraryAccessPanelProps } from "./library-access-panel";
import { useImportedAudioFiles } from "./use-imported-audio-files";

const PAGE_SIZE = 50;
type PermissionResponse = Awaited<
  ReturnType<typeof LegacyMediaLibrary.getPermissionsAsync>
>;
type DeviceTrack = {
  id: string;
  title: string;
  subtitle: string;
};
type PermissionReadResult =
  | { permission: PermissionResponse; errorMessage: null }
  | { permission: null; errorMessage: string };
type LibraryTrack = DeviceTrack & {
  source: "device" | "imported";
};
type ScanResult =
  | { tracks: DeviceTrack[]; offset: number; hasMore: boolean; error: null }
  | { tracks: null; offset: null; hasMore: null; error: string };

function getErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message.includes("not declared in AndroidManifest")) {
    return "Audio scanning is not enabled in this installed version. Install an updated VYRA build with audio access, then try again.";
  }

  return message || "Audio library access failed. Try again.";
}

function formatDuration(duration: number | null) {
  if (duration === null || !Number.isFinite(duration)) return "On this device";

  const minutes = Math.floor(duration / 60);
  const seconds = Math.floor(duration % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function LibraryAccessPanel(props: LibraryAccessPanelProps) {
  return <AndroidAudioLibraryPanel {...props} />;
}

function AndroidAudioLibraryPanel({
  mode,
}: LibraryAccessPanelProps) {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const [permission, setPermission] = useState<PermissionResponse | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [isRequesting, setIsRequesting] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const readPermission = useCallback(async (): Promise<PermissionReadResult> => {
    try {
      const nextPermission = await LegacyMediaLibrary.getPermissionsAsync(
        false,
        ["audio"],
      );
      return { permission: nextPermission, errorMessage: null };
    } catch (error) {
      return { permission: null, errorMessage: getErrorMessage(error) };
    }
  }, []);

  const applyPermissionResult = useCallback(
    (result: PermissionReadResult) => {
      setPermission(result.permission);
      setPermissionError(result.errorMessage);
      setIsChecking(false);
    },
    [],
  );

  useEffect(() => {
    let isCurrent = true;
    const checkPermission = () => {
      void readPermission().then((result) => {
        if (isCurrent) applyPermissionResult(result);
      });
    };

    checkPermission();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setIsChecking(true);
        checkPermission();
      }
    });

    return () => {
      isCurrent = false;
      subscription.remove();
    };
  }, [applyPermissionResult, readPermission]);

  const handlePermissionAction = async () => {
    setIsRequesting(true);

    try {
      if (permission === null) {
        setIsChecking(true);
        applyPermissionResult(await readPermission());
      } else if (!permission.canAskAgain) {
        await Linking.openSettings();
      } else {
        const nextPermission =
          await LegacyMediaLibrary.requestPermissionsAsync(false, ["audio"]);
        setPermission(nextPermission);
        setPermissionError(null);
      }
    } catch (error) {
      setPermissionError(getErrorMessage(error));
    } finally {
      setIsRequesting(false);
    }
  };

  if (mode === "library") {
    return (
      <AndroidLibraryScreen
        permission={permission}
        permissionError={permissionError}
        isChecking={isChecking}
        isRequesting={isRequesting}
        theme={theme}
        onPermissionAction={() => void handlePermissionAction()}
      />
    );
  }

  const isGranted = permission?.granted === true;
  const needsSettings = permission !== null && !permission.canAskAgain;

  return (
    <View className="gap-5 rounded-[26px] border border-border bg-surface p-5 dark:border-border-dark dark:bg-surface-dark">
      <View className="h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 dark:bg-accent-dark/10">
        <Ionicons name="folder-open-outline" size={24} color={theme.accent} />
      </View>
      <View className="gap-2">
        <Text className="font-display text-xl font-bold text-ink dark:text-ink-dark">
          Connect your music library.
        </Text>
        <Text className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark">
          Grant audio access to scan songs across this device. The button below
          imports only the individual files you choose.
        </Text>
      </View>

      <PermissionStatus
        permission={permission}
        isChecking={isChecking}
        permissionError={permissionError}
        theme={theme}
      />

      {!isGranted ? (
        <Pressable
          accessibilityRole="button"
          disabled={isChecking || isRequesting}
          className="min-h-[52px] flex-row items-center justify-center gap-2 rounded-full bg-accent px-5 active:opacity-80 disabled:opacity-50 dark:bg-accent-dark"
          onPress={() => void handlePermissionAction()}
        >
          {isRequesting ? (
            <ActivityIndicator size="small" color={theme.accentContrast} />
          ) : null}
          <Text className="font-display text-base font-bold text-accent-contrast dark:text-accent-contrast-dark">
            {isRequesting
              ? "Opening…"
              : needsSettings
                ? "Open Settings"
                : permissionError
                  ? "Try again"
                  : "Allow audio access"}
          </Text>
        </Pressable>
      ) : null}

      <AudioFileImportButton label="Import individual audio files" />
    </View>
  );
}

function PermissionStatus({
  permission,
  isChecking,
  permissionError,
  theme,
}: {
  permission: PermissionResponse | null;
  isChecking: boolean;
  permissionError: string | null;
  theme: typeof palette.dark;
}) {
  const isGranted = permission?.granted === true;

  return (
    <View className="flex-row items-start gap-3 rounded-2xl bg-elevated p-4 dark:bg-elevated-dark">
      {isChecking ? (
        <ActivityIndicator size="small" color={theme.accent} />
      ) : (
        <Ionicons
          name={isGranted ? "checkmark-circle" : "information-circle"}
          size={20}
          color={isGranted ? theme.accent : theme.secondary}
        />
      )}
      <Text
        selectable
        accessibilityRole={permissionError ? "alert" : undefined}
        className="flex-1 font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
      >
        {isChecking
          ? "Checking audio access…"
          : permissionError ??
            (isGranted
              ? "Audio access is on. VYRA can scan your device music from the Library tab."
              : "You can allow audio access now or set it up later in Library.")}
      </Text>
    </View>
  );
}

function AndroidLibraryScreen({
  permission,
  permissionError,
  isChecking,
  isRequesting,
  theme,
  onPermissionAction,
}: {
  permission: PermissionResponse | null;
  permissionError: string | null;
  isChecking: boolean;
  isRequesting: boolean;
  theme: typeof palette.dark;
  onPermissionAction: () => void;
}) {
  const {
    files: importedFiles,
    isLoading: isLoadingImports,
    errorMessage: importError,
    refresh: refreshImports,
  } = useImportedAudioFiles();
  const [deviceTracks, setDeviceTracks] = useState<DeviceTrack[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [hasCompletedScan, setHasCompletedScan] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const scanPage = useCallback(
    async (pageOffset: number): Promise<ScanResult> => {
      try {
        const assets = await new MediaLibrary.Query()
          .eq(MediaLibrary.AssetField.MEDIA_TYPE, MediaLibrary.MediaType.AUDIO)
          .orderBy(MediaLibrary.AssetField.CREATION_TIME)
          .limit(PAGE_SIZE)
          .offset(pageOffset)
          .exeForMetadata();

        return {
          tracks: assets.map((asset) => ({
            id: asset.id,
            title: asset.filename ?? "Untitled audio",
            subtitle: formatDuration(asset.duration),
          })),
          offset: pageOffset + assets.length,
          hasMore: assets.length === PAGE_SIZE,
          error: null,
        };
      } catch (error) {
        return {
          tracks: null,
          offset: null,
          hasMore: null,
          error: getErrorMessage(error),
        };
      }
    },
    [],
  );

  const applyScanResult = useCallback(
    (result: ScanResult, append: boolean) => {
      if (result.tracks === null) {
        setScanError(result.error);
      } else {
        setDeviceTracks((current) =>
          append ? [...current, ...result.tracks] : result.tracks,
        );
        setOffset(result.offset);
        setHasMore(result.hasMore);
        setScanError(null);
      }
      setIsScanning(false);
      setHasCompletedScan(true);
    },
    [],
  );

  useEffect(() => {
    if (!permission?.granted) return;

    let isCurrent = true;
    void scanPage(0).then((result) => {
      if (isCurrent) applyScanResult(result, false);
    });

    return () => {
      isCurrent = false;
    };
  }, [applyScanResult, permission?.granted, scanPage]);

  const tracks: LibraryTrack[] = [
    ...(permission?.granted ? deviceTracks : []).map((track) => ({
      ...track,
      source: "device" as const,
    })),
    ...importedFiles.map((file) => ({
      id: `imported-${file.id}`,
      title: file.name,
      subtitle: "Imported audio",
      source: "imported" as const,
    })),
  ].sort((left, right) => left.title.localeCompare(right.title));

  const isInitialScan =
    permission?.granted === true && !hasCompletedScan && !scanError;

  const loadMore = () => {
    if (!isScanning && !isInitialScan && hasMore) {
      setIsScanning(true);
      void scanPage(offset).then((result) => applyScanResult(result, true));
    }
  };

  const refreshLibrary = () => {
    refreshImports();
    if (permission?.granted && !isScanning && !isInitialScan) {
      setIsScanning(true);
      void scanPage(0).then((result) => applyScanResult(result, false));
    }
  };

  return (
    <FlatList
      data={tracks}
      keyExtractor={(track) => `${track.source}-${track.id}`}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-3 px-5 pb-10 pt-6"
      ListHeaderComponent={
        <View className="gap-6 pb-3">
          <View className="gap-3">
            <Text className="font-medium text-xs uppercase tracking-[0.18em] text-accent dark:text-accent-dark">
              YOUR COLLECTION
            </Text>
            <Text className="font-display text-3xl leading-tight text-ink dark:text-ink-dark">
              Library
            </Text>
            <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
              Songs on this device and audio files you import appear here.
            </Text>
          </View>

          <PermissionStatus
            permission={permission}
            isChecking={isChecking}
            permissionError={permissionError}
            theme={theme}
          />

          {!permission?.granted ? (
            <Pressable
              accessibilityRole="button"
              disabled={isChecking || isRequesting}
              className="min-h-[52px] flex-row items-center justify-center gap-2 rounded-full bg-accent px-5 active:opacity-80 disabled:opacity-50 dark:bg-accent-dark"
              onPress={onPermissionAction}
            >
              {isRequesting ? (
                <ActivityIndicator size="small" color={theme.accentContrast} />
              ) : null}
              <Text className="font-display text-base font-bold text-accent-contrast dark:text-accent-contrast-dark">
                {isRequesting
                  ? "Opening…"
                  : permission && !permission.canAskAgain
                    ? "Open Settings"
                    : permissionError
                      ? "Try again"
                      : "Allow audio access"}
              </Text>
            </Pressable>
          ) : null}

          <AudioFileImportButton
            label="Import audio files"
            onImportComplete={refreshImports}
            variant="primary"
          />

          {scanError || importError ? (
            <Text
              selectable
              accessibilityRole="alert"
              className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
            >
              {scanError ?? importError}
            </Text>
          ) : null}

          <View className="flex-row items-center justify-between">
            <Text className="font-display text-lg font-bold text-ink dark:text-ink-dark">
              Songs
            </Text>
            {permission?.granted ? (
              <Pressable
                accessibilityRole="button"
                disabled={isScanning || isInitialScan}
                className="min-h-11 flex-row items-center gap-2 rounded-full px-3 active:opacity-70 disabled:opacity-50"
                onPress={refreshLibrary}
              >
                <Ionicons
                  name="refresh"
                  size={17}
                  color={theme.accent}
                />
                <Text className="font-sans text-sm font-medium text-accent dark:text-accent-dark">
                  Rescan
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      }
      ListEmptyComponent={
        <View className="items-center gap-2 rounded-2xl border border-border bg-surface px-5 py-8 dark:border-border-dark dark:bg-surface-dark">
          {isChecking ? (
            <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
              Checking audio access…
            </Text>
          ) : permissionError ? (
            <Text
              selectable
              accessibilityRole="alert"
              className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
            >
              {permissionError}
            </Text>
          ) : !permission?.granted ? (
            <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
              Allow audio access or import files to add music.
            </Text>
          ) : isScanning || isInitialScan || isLoadingImports ? (
            <ActivityIndicator size="small" color={theme.accent} />
          ) : scanError || importError ? (
            <Text
              selectable
              accessibilityRole="alert"
              className="font-sans text-sm leading-5 text-secondary dark:text-secondary-dark"
            >
              {scanError ?? importError}
            </Text>
          ) : (
            <Text className="font-sans text-sm text-secondary dark:text-secondary-dark">
              No audio found yet. Import files to get started.
            </Text>
          )}
        </View>
      }
      renderItem={({ item }) => (
        <AudioFileRow title={item.title} subtitle={item.subtitle} />
      )}
      ListFooterComponent={
        hasMore ? (
          <Pressable
            accessibilityRole="button"
            disabled={isScanning}
            className="min-h-11 items-center justify-center rounded-full bg-elevated px-5 active:opacity-70 disabled:opacity-50 dark:bg-elevated-dark"
            onPress={loadMore}
          >
            <Text className="font-sans text-sm font-medium text-ink dark:text-ink-dark">
              {isScanning ? "Loading…" : "Load more songs"}
            </Text>
          </Pressable>
        ) : undefined
      }
    />
  );
}
