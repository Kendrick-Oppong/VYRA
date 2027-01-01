import { MiniPlayerAccessory } from "@/components/navigation/mini-player-accessory";
import { TABS } from "@/constants/navigation";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { Pressable, Text, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { selectHasCurrentTrack, useAppStore } from "@/store";

function VyraTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: Readonly<BottomTabBarProps>) {
  const insets = useSafeAreaInsets();
  const isDark = useAppColorScheme() === "dark";
  const theme = isDark ? palette.dark : palette.light;
  return (
    <View
      className="absolute bottom-0 left-0 right-0 items-center"
      style={{
        paddingBottom: insets.bottom,
        backgroundColor: theme.glassSurface,
      }}
      pointerEvents="box-none"
    >
      <MiniPlayerAccessory />
      <View
        className="w-full flex-row items-center justify-between border-t-[0.3px] py-2"
        style={{
          backgroundColor: theme.glassSurface,
          borderColor: theme.border,
        }}
      >
        {state.routes.map((route, index) => {
          const tab = TABS.find((item) => item.name === route.name);
          if (!tab) return null;

          const focused = state.index === index;
          const options = descriptors[route.key]?.options;
          const configuredLabel = options?.tabBarLabel ?? options?.title;
          const label =
            typeof configuredLabel === "string" ? configuredLabel : tab.label;
          const onPress = () => {
            emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused) {
              navigateToTab(route.key);
            }
          };
          const onLongPress = () =>
            emitter.emit({ type: "tabLongPress", target: route.key });

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={
                options?.tabBarAccessibilityLabel ?? String(label)
              }
              testID={options?.tabBarButtonTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              className="min-h-[60px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2"
              style={{ position: "relative" }}
              android_ripple={{ color: theme.accentSoft, borderless: true }}
            >
              {focused ? (
                <Animated.View
                  key={`${route.key}-selected`}
                  entering={ZoomIn.springify().damping(18).stiffness(180)}
                >
                  <Ionicons
                    name={tab.selectedIcon}
                    size={22}
                    color={theme.accent}
                  />
                </Animated.View>
              ) : (
                <View key={`${route.key}-idle`}>
                  <Ionicons
                    name={tab.defaultIcon}
                    size={22}
                    color={theme.muted}
                  />
                </View>
              )}
              <Text
                className="font-display text-xs font-semibold"
                style={{ color: focused ? theme.accent : theme.muted }}
                numberOfLines={1}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const hasTrack = useAppStore(selectHasCurrentTrack);
  const isDark = useAppColorScheme() === "dark";
  const theme = isDark ? palette.dark : palette.light;

  return (
    <Tabs
      tabBar={(props) => <VyraTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: "shift",
        transitionSpec: {
          animation: "spring",
          config: {
            stiffness: 220,
            damping: 26,
            mass: 0.85,
          },
        },
        sceneStyle: {
          backgroundColor: theme.canvas,
          paddingBottom: 78 + (hasTrack ? 66 : 0) + insets.bottom,
        },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: tab.label }}
        />
      ))}
    </Tabs>
  );
}
