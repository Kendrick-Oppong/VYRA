import { RefreshControl } from "react-native";
import { createElement } from "react";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import palette from "@/theme/palette.json";

type PullToRefreshControlProps = {
  refreshing: boolean;
  onRefresh: () => void;
  enabled?: boolean;
  progressViewOffset?: number;
};

// ScrollView injects its content into the refresh element on Android.
// Pass the native RefreshControl element directly so that content is retained.
export function usePullToRefreshControl({
  refreshing,
  onRefresh,
  enabled,
  progressViewOffset,
}: PullToRefreshControlProps) {
  const colorScheme = useAppColorScheme();
  const accent =
    colorScheme === "dark" ? palette.dark.accent : palette.light.accent;

  return createElement(RefreshControl, {
    refreshing,
    onRefresh,
    enabled,
    progressViewOffset,
    tintColor: accent,
    colors: [accent],
  });
}
