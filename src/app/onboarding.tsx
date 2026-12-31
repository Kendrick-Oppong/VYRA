import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

const COVERS = [
  require("../../assets/images/onboarding/amber-horizon.jpg"),
  require("../../assets/images/onboarding/bronze-echo.jpg"),
  require("../../assets/images/onboarding/crimson-stage.jpg"),
  require("../../assets/images/onboarding/harbor-midnight.jpg"),
  require("../../assets/images/onboarding/obsidian-vinyl.jpg"),
  require("../../assets/images/onboarding/prism-studies.jpg"),
  require("../../assets/images/onboarding/rain-glasshouse.jpg"),
  require("../../assets/images/onboarding/solstice-mist.jpg"),
  require("../../assets/images/onboarding/travertine-chambers.jpg"),
  require("../../assets/images/onboarding/velvet-dusk.jpg"),
];

const GAP = 12;
const TOP_FADE = 0;
const BOTTOM_FADE = 80;

function CoverColumn({
  index,
  size,
  animate,
}: {
  index: number;
  size: number;
  animate: boolean;
}) {
  const [progress] = useState(() => new Animated.Value(0));
  const loopHeight = COVERS.length * (size + GAP);
  const covers = [...COVERS.slice(index * 2), ...COVERS.slice(0, index * 2)];
  const reverse = index === 1;

  useEffect(() => {
    if (!animate) return;
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 60000 + index * 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, index, progress]);

  return (
    <Animated.View
      style={{
        width: size,
        gap: GAP,
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: reverse ? [-loopHeight, 0] : [0, -loopHeight],
            }),
          },
        ],
      }}
    >
      {[...covers, ...covers].map((source, i) => (
        <Image
          key={i}
          source={source}
          contentFit="cover"
          transition={350}
          style={{ width: size, height: size, borderRadius: 20 }}
        />
      ))}
    </Animated.View>
  );
}

export default function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const colorScheme = useAppColorScheme();
  const { canvas } = colorScheme === "dark" ? palette.dark : palette.light;
  const [animate, setAnimate] = useState(false);
  const [entrance] = useState(() => new Animated.Value(0));
  const size = (width * 1.25 - GAP * 2) / 3;

  useEffect(() => {
    let cancelled = false;

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled) return;
      if (reduceMotion) {
        entrance.setValue(1);
        return;
      }
      setAnimate(true);
      Animated.timing(entrance, {
        toValue: 1,
        duration: 900,
        delay: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });

    return () => {
      cancelled = true;
    };
  }, [entrance]);

  return (
    <View className="flex-1 bg-canvas dark:bg-canvas-dark">
      <Stack.Screen options={{ headerShown: false }} />

      <View className="flex-1 overflow-hidden">
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel="A moving wall of album artwork"
          style={{
            flexDirection: "row",
            gap: GAP,
            // Keep this box the size of the visible area so the tilt pivots
            // on screen, not halfway down the full length of the columns.
            position: "absolute",
            top: -60,
            bottom: -60,
            left: -width * 0.125,
            width: width * 1.25,
            transform: [{ rotate: "-8deg" }],
          }}
        >
          {[0, 1, 2].map((index) => (
            <CoverColumn
              key={index}
              index={index}
              size={size}
              animate={animate}
            />
          ))}
        </View>

        {/* Keeps the status bar readable over dark or light artwork. */}
        <LinearGradient
          pointerEvents="none"
          // D1 is 82% opacity, 00 is fully transparent.
          colors={[`${canvas}D1`, `${canvas}D1`, `${canvas}00`]}
          locations={[0, top / (top + TOP_FADE), 1]}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: top + TOP_FADE,
          }}
        />

        <LinearGradient
          pointerEvents="none"
          colors={[`${canvas}00`, `${canvas}99`, canvas]}
          locations={[0, 0.6, 1]}
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: BOTTOM_FADE,
          }}
        />
      </View>

      <View
        className="absolute left-5 right-5 flex-row items-center justify-between"
        style={{ top: top + 8 }}
      >
        <View className="min-h-11 flex-row items-center gap-2.5 rounded-full bg-canvas py-1 pl-1 pr-4 dark:bg-canvas-dark">
          <View className="h-9 w-9 items-center justify-center rounded-full bg-accent-soft dark:bg-accent-soft-dark">
            <Text className="font-display text-lg font-bold text-accent dark:text-accent-dark">
              V
            </Text>
          </View>
          <Text className="font-display text-sm font-bold tracking-[0.2em] text-ink dark:text-ink-dark">
            VYRA
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center rounded-full bg-canvas px-4 active:opacity-70 dark:bg-canvas-dark"
          onPress={() => router.replace("/(tabs)/home")}
        >
          <Text className="font-sans text-sm font-medium text-ink dark:text-ink-dark">
            Skip
          </Text>
        </Pressable>
      </View>

      <Animated.View
        style={{
          opacity: entrance,
          transform: [
            {
              translateY: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [24, 0],
              }),
            },
          ],
        }}
      >
        <View
          className="gap-7 px-6 pt-2"
          style={{ paddingBottom: Math.max(bottom, 16) }}
        >
          <View className="gap-3">
            <Text className="font-display text-xs font-bold uppercase tracking-[0.2em] text-accent dark:text-accent-dark">
              A more personal listening space
            </Text>
            <Text className="font-display text-[25px] font-bold leading-[27px] text-ink dark:text-ink-dark">
              Music should look as good as it sounds.
            </Text>
            <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
              Your music, your atmosphere. Settle in with rich artwork,
              immersive playback, and thoughtful tools made for listening.
            </Text>
          </View>

          <View className="gap-4">
            <Pressable
              accessibilityRole="button"
              className="min-h-[56px] items-center justify-center rounded-full bg-accent px-5 active:scale-[0.98] active:opacity-90 dark:bg-accent-dark"
              onPress={() => router.replace("/(tabs)/home")}
            >
              <Text className="font-display text-base font-bold text-accent-contrast dark:text-accent-contrast-dark">
                Start listening
              </Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}
