import { useCallback, useEffect } from "react";
import { Text, View } from "react-native";
import {
  GestureDetector,
  usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  ReduceMotion,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const ALPHABET_EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const TICK_TRANSITION_MS = 110;

function getIndexAtPosition(y: number, height: number) {
  "worklet";
  return Math.max(
    0,
    Math.min(
      LETTERS.length - 1,
      Math.floor((y / Math.max(height, 1)) * LETTERS.length),
    ),
  );
}

function AlphabeticalTick({
  index,
  selectedIndex,
  available,
  accent,
  muted,
}: {
  index: number;
  selectedIndex: SharedValue<number>;
  available: boolean;
  accent: string;
  muted: string;
}) {
  const tickStyle = useAnimatedStyle(
    () => {
      const active = selectedIndex.get() === index;
      return {
        opacity: withTiming(active ? 1 : available ? 0.42 : 0.2, {
          duration: TICK_TRANSITION_MS,
          easing: ALPHABET_EASE_OUT,
          reduceMotion: ReduceMotion.System,
        }),
        backgroundColor: withTiming(active ? accent : muted, {
          duration: TICK_TRANSITION_MS,
          easing: ALPHABET_EASE_OUT,
          reduceMotion: ReduceMotion.System,
        }),
        transform: [
          {
            scaleX: withTiming(active ? 1 : 0.38, {
              duration: TICK_TRANSITION_MS,
              easing: ALPHABET_EASE_OUT,
              reduceMotion: ReduceMotion.System,
            }),
          },
          {
            scaleY: withTiming(active ? 1.35 : 1, {
              duration: TICK_TRANSITION_MS,
              easing: ALPHABET_EASE_OUT,
              reduceMotion: ReduceMotion.System,
            }),
          },
        ],
      };
    },
    process.env.EXPO_OS === "web"
      ? [accent, available, index, muted, selectedIndex]
      : undefined,
  );

  return (
    <View className="w-full flex-1 items-center justify-center">
      <Animated.View className="h-[2px] w-4 rounded-full" style={tickStyle} />
    </View>
  );
}

function AlphabeticalPreviewLetter({
  index,
  letter,
  selectedIndex,
  accent,
}: {
  index: number;
  letter: string;
  selectedIndex: SharedValue<number>;
  accent: string;
}) {
  const letterStyle = useAnimatedStyle(
    () => {
      const active = selectedIndex.get() === index;
      return {
        opacity: withTiming(active ? 1 : 0, {
          duration: 75,
          easing: ALPHABET_EASE_OUT,
          reduceMotion: ReduceMotion.System,
        }),
        transform: [{ scale: withTiming(active ? 1 : 0.88, { duration: 75 }) }],
      };
    },
    process.env.EXPO_OS === "web" ? [index, selectedIndex] : undefined,
  );

  return (
    <Animated.View
      pointerEvents="none"
      className="absolute inset-0 items-center justify-center"
      style={letterStyle}
    >
      <Text className="font-display text-sm font-bold" style={{ color: accent }}>
        {letter}
      </Text>
    </Animated.View>
  );
}

export function AlphabeticalFastScroller({
  availableLetters,
  activeLetter,
  onSelectLetter,
}: {
  availableLetters: ReadonlySet<string>;
  activeLetter: string | null;
  onSelectLetter: (letter: string) => void;
}) {
  const theme = useAppColorScheme() === "dark" ? palette.dark : palette.light;
  const reducedMotion = useReducedMotion();
  const railHeight = useSharedValue(1);
  const selectedIndex = useSharedValue(
    Math.max(0, LETTERS.indexOf(activeLetter ?? "A")),
  );
  const gestureStartY = useSharedValue(0);
  const previewProgress = useSharedValue(0);

  useEffect(() => {
    const index = LETTERS.indexOf(activeLetter ?? "A");
    selectedIndex.set(Math.max(0, index));
  }, [activeLetter, selectedIndex]);

  const handleIndexChange = useCallback(
    (index: number) => {
      onSelectLetter(LETTERS[index]);
    },
    [onSelectLetter],
  );

  const pan = usePanGesture({
    minDistance: 0,
    onActivate: (event) => {
      "worklet";
      gestureStartY.set(event.y);
      selectedIndex.set(getIndexAtPosition(event.y, railHeight.get()));
      previewProgress.set(
        withTiming(1, {
          duration: 140,
          easing: ALPHABET_EASE_OUT,
          reduceMotion: ReduceMotion.System,
        }),
      );
    },
    onUpdate: (event) => {
      "worklet";
      const index = getIndexAtPosition(
        gestureStartY.get() + event.translationY,
        railHeight.get(),
      );
      if (index !== selectedIndex.get()) selectedIndex.set(index);
    },
    onDeactivate: (event) => {
      "worklet";
      const finalIndex = getIndexAtPosition(
        gestureStartY.get() + event.translationY,
        railHeight.get(),
      );
      selectedIndex.set(finalIndex);
      scheduleOnRN(handleIndexChange, finalIndex);
      previewProgress.set(
        withTiming(0, {
          duration: 150,
          easing: ALPHABET_EASE_OUT,
          reduceMotion: ReduceMotion.System,
        }),
      );
    },
  });

  const previewStyle = useAnimatedStyle(() => {
    const progress = previewProgress.get();
    const letterPosition =
      ((selectedIndex.get() + 0.5) / LETTERS.length) * railHeight.get();
    return {
      opacity: progress,
      transform: [
        { translateX: reducedMotion ? 0 : 7 * (1 - progress) },
        {
          translateY: Math.max(
            0,
            Math.min(railHeight.get() - 36, letterPosition - 18),
          ),
        },
        { scale: reducedMotion ? 1 : 0.94 + progress * 0.06 },
      ],
    };
  }, [reducedMotion]);

  const handleAccessibilityAction = useCallback(
    (event: { nativeEvent: { actionName: string } }) => {
      const currentIndex = Math.max(0, LETTERS.indexOf(activeLetter ?? "A"));
      const nextIndex = Math.max(
        0,
        Math.min(
          LETTERS.length - 1,
          currentIndex + (event.nativeEvent.actionName === "increment" ? 1 : -1),
        ),
      );
      selectedIndex.set(nextIndex);
      handleIndexChange(nextIndex);
    },
    [activeLetter, handleIndexChange, selectedIndex],
  );

  return (
    <GestureDetector gesture={pan}>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel="Jump through songs by letter"
        accessibilityHint="Swipe up or down to preview letters, then release to jump."
        accessibilityValue={{ text: activeLetter ?? "A" }}
        accessibilityActions={[
          { name: "increment", label: "Next letter" },
          { name: "decrement", label: "Previous letter" },
        ]}
        onAccessibilityAction={handleAccessibilityAction}
        onLayout={(event) => {
          railHeight.set(event.nativeEvent.layout.height);
        }}
        className="absolute bottom-2 right-1 top-2 w-6 items-center rounded-full px-1"
        style={{ backgroundColor: theme.glassSurface }}
      >
        {LETTERS.map((letter, index) => (
          <AlphabeticalTick
            key={letter}
            index={index}
            selectedIndex={selectedIndex}
            available={availableLetters.has(letter)}
            accent={theme.accent}
            muted={theme.muted}
          />
        ))}
        <Animated.View
          pointerEvents="none"
          className="absolute -left-11 h-9 w-9 items-center justify-center rounded-xl"
          style={[{ backgroundColor: theme.surface }, previewStyle]}
        >
          {LETTERS.map((letter, index) => (
            <AlphabeticalPreviewLetter
              key={letter}
              index={index}
              letter={letter}
              selectedIndex={selectedIndex}
              accent={theme.accent}
            />
          ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}
