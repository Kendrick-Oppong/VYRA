import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";

export function AppLaunchScreen() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#08080B",
      }}
    >
      <StatusBar style="light" />
      <Image
        source={require("../../assets/images/splash-icon.png")}
        contentFit="contain"
        style={{ width: 140, height: 140 }}
      />
    </View>
  );
}
