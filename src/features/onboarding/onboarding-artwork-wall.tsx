import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Animated, Easing, View } from "react-native";

export const ONBOARDING_COVERS = [
  require("../../../assets/images/onboarding/amber-horizon.jpg"),
  require("../../../assets/images/onboarding/bronze-echo.jpg"),
  require("../../../assets/images/onboarding/crimson-stage.jpg"),
  require("../../../assets/images/onboarding/harbor-midnight.jpg"),
  require("../../../assets/images/onboarding/obsidian-vinyl.jpg"),
  require("../../../assets/images/onboarding/prism-studies.jpg"),
  require("../../../assets/images/onboarding/rain-glasshouse.jpg"),
  require("../../../assets/images/onboarding/solstice-mist.jpg"),
  require("../../../assets/images/onboarding/travertine-chambers.jpg"),
  require("../../../assets/images/onboarding/velvet-dusk.jpg"),
];

const GAP = 12;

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
  const loopHeight = ONBOARDING_COVERS.length * (size + GAP);
  const covers = [
    ...ONBOARDING_COVERS.slice(index * 2),
    ...ONBOARDING_COVERS.slice(0, index * 2),
  ];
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
          key={`${index}-${i}`}
          source={source}
          contentFit="cover"
          transition={350}
          style={{ width: size, height: size, borderRadius: 20 }}
        />
      ))}
    </Animated.View>
  );
}

export function OnboardingArtworkWall({
  width,
  size,
  animate,
}: {
  width: number;
  size: number;
  animate: boolean;
}) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="A moving wall of album artwork"
      style={{
        flexDirection: "row",
        gap: GAP,
        position: "absolute",
        top: -60,
        bottom: -60,
        left: -width * 0.125,
        width: width * 1.25,
        transform: [{ rotate: "-8deg" }],
      }}
    >
      {[0, 1, 2].map((index) => (
        <CoverColumn key={index} index={index} size={size} animate={animate} />
      ))}
    </View>
  );
}
