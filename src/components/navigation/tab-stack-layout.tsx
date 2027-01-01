import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, Stack } from "expo-router";
import { Pressable } from "react-native";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

interface TabStackLayoutProps {
  title?: string;
  hideIndexHeader?: boolean;
}

export function TabStackLayout({
  title = "VYRA",
  hideIndexHeader = false,
}: Readonly<TabStackLayoutProps>) {
  const colorScheme = useAppColorScheme();
  const theme = colorScheme === "dark" ? palette.dark : palette.light;

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: theme.canvas },
        headerRight: () => (
          <Link href="/search" asChild>
            <Pressable
              accessibilityLabel="Search your music"
              accessibilityRole="button"
              className="min-h-11 min-w-11 items-center justify-center px-3 active:opacity-70"
            >
              <Ionicons
                name="search"
                size={20}
                color={theme.accent}
              />
            </Pressable>
          </Link>
        ),
        headerShadowVisible: false,
        headerStyle: { backgroundColor: theme.canvas },
        headerTintColor: theme.text,
        headerTitle: title,
        headerTitleStyle: {
          fontFamily: "Bai Jamjuree",
          fontSize: 18,
          fontWeight: "700",
        },
      }}
    >
      <Stack.Screen name="index" options={{ title, headerShown: !hideIndexHeader }} />
    </Stack>
  );
}
