import Ionicons from "@expo/vector-icons/Ionicons";
import { VectorIcon } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { Platform } from "react-native";
import { MiniPlayerAccessory } from "@/components/navigation/mini-player-accessory";
import { TABS } from "@/constants/navigation";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

export default function TabsLayout() {
  const colorScheme = useAppColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? palette.dark : palette.light;

  // Let iOS choose a legible idle tint on Liquid Glass; tune other platforms.
  const idleColor = Platform.OS === "ios" ? undefined : theme.secondary;

  return (
    <NativeTabs
      backgroundColor={theme.surface}
      blurEffect={
        isDark ? "systemChromeMaterialDark" : "systemChromeMaterialLight"
      }
      iconColor={{ default: idleColor, selected: theme.accent }}
      indicatorColor={theme.accentSoft}
      labelStyle={{
        default: {
          color: idleColor,
          fontFamily: "Bai Jamjuree",
          fontSize: 10,
          fontWeight: "500",
        },
        selected: {
          color: theme.accent,
          fontFamily: "Bai Jamjuree",
          fontSize: 10,
          fontWeight: "700",
        },
      }}
      minimizeBehavior="onScrollDown"
      rippleColor={theme.accentSoft}
      shadowColor={theme.border}
      tintColor={theme.accent}
      titlePositionAdjustment={{ vertical: -1 }}
    >
      <NativeTabs.BottomAccessory>
        <MiniPlayerAccessory />
      </NativeTabs.BottomAccessory>
      {TABS.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon
            sf={{ default: tab.sfDefault, selected: tab.sfSelected }}
            src={{
              default: <VectorIcon family={Ionicons} name={tab.defaultIcon} />,
              selected: (
                <VectorIcon family={Ionicons} name={tab.selectedIcon} />
              ),
            }}
          />
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
