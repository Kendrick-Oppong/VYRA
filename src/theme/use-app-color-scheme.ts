import { useSyncExternalStore } from "react";
import { useColorScheme } from "react-native";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function useAppColorScheme() {
  const systemColorScheme = useColorScheme();
  const isHydrated = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  return process.env.EXPO_OS === "web" && !isHydrated
    ? "light"
    : systemColorScheme;
}
