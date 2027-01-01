import "../../global.css";
import { BaiJamjuree_400Regular } from "@expo-google-fonts/bai-jamjuree/400Regular";
import { BaiJamjuree_500Medium } from "@expo-google-fonts/bai-jamjuree/500Medium";
import { BaiJamjuree_600SemiBold } from "@expo-google-fonts/bai-jamjuree/600SemiBold";
import { BaiJamjuree_700Bold } from "@expo-google-fonts/bai-jamjuree/700Bold";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "expo-router/react-navigation";
import { useEffect } from "react";
import { AppLaunchScreen } from "@/components/app-launch-screen";
import { PlaybackProvider } from "@/features/player/playback-provider";
import { QueryProvider } from "@/providers/query-provider";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;
  const baseTheme = colorScheme === "dark" ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: theme.canvas,
      card: theme.surface,
      text: theme.text,
      border: theme.border,
      primary: theme.accent,
    },
  };
  const [fontsLoaded, fontError] = useFonts([
    {
      fontFamily: "Bai Jamjuree",
      fontDefinitions: [
        { path: BaiJamjuree_400Regular, weight: 400 },
        { path: BaiJamjuree_500Medium, weight: 500 },
        { path: BaiJamjuree_600SemiBold, weight: 600 },
        { path: BaiJamjuree_700Bold, weight: 700 },
      ],
    },
  ]);

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  if (fontError) {
    throw fontError;
  }

  if (!fontsLoaded) {
    return <AppLaunchScreen />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={navigationTheme}>
        <QueryProvider>
          <PlaybackProvider>
            <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
            <Stack screenOptions={{ contentStyle: { backgroundColor: theme.canvas } }}>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="onboarding" options={{ title: "Welcome" }} />
              <Stack.Screen name="search" options={{ title: "Search" }} />
              <Stack.Screen
                name="now-playing"
                options={{ presentation: "modal", title: "Now Playing" }}
              />
              <Stack.Screen
                name="queue"
                options={{
                  presentation: "formSheet",
                  sheetAllowedDetents: [0.5, 1],
                  sheetGrabberVisible: true,
                  title: "Queue",
                }}
              />
              <Stack.Screen
                name="lyrics-studio"
                options={{
                  presentation: "formSheet",
                  sheetAllowedDetents: [0.5, 1],
                  sheetGrabberVisible: true,
                  title: "Lyrics Studio",
                }}
              />
              <Stack.Screen name="visuals" options={{ title: "Visuals" }} />
              <Stack.Screen name="sonic-lab" options={{ title: "Sonic Lab" }} />
              <Stack.Screen
                name="settings/[section]"
                options={{ title: "Settings" }}
              />
              <Stack.Screen
                name="details/[type]/[id]"
                options={{ title: "Details" }}
              />
            </Stack>
          </PlaybackProvider>
        </QueryProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
