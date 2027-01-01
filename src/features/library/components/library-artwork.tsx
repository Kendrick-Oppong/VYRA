import { memo } from "react";
import { View } from "react-native";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

export const LibraryArtwork = memo(function LibraryArtwork() {
  const theme = useAppColorScheme() === "dark" ? palette.dark : palette.light;
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      className="h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-elevated dark:bg-elevated-dark"
    >
      <View
        className="h-10 w-10 items-center justify-center rounded-full border"
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}
      >
        <View
          className="h-7 w-7 items-center justify-center rounded-full border"
          style={{ borderColor: theme.muted }}
        >
          <View className="h-3 w-3 rounded-full" style={{ backgroundColor: theme.accent }} />
        </View>
      </View>
    </View>
  );
});
