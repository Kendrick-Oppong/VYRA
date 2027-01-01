import { RefreshControl } from "react-native";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import palette from "@/theme/palette.json";

type PullToRefreshControlProps = {
  refreshing: boolean;
  onRefresh: () => void;
  enabled?: boolean;
  progressViewOffset?: number;
};

export function PullToRefreshControl({
  refreshing,
  onRefresh,
  enabled,
  progressViewOffset,
}: PullToRefreshControlProps) {
  const colorScheme = useAppColorScheme();
  const accent =
    colorScheme === "dark" ? palette.dark.accent : palette.light.accent;

  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      enabled={enabled}
      progressViewOffset={progressViewOffset}
      tintColor={accent}
      colors={[accent]}
    />
  );
}
