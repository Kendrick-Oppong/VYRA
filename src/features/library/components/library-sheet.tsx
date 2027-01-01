import Ionicons from "@expo/vector-icons/Ionicons";
import { type ReactNode } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import palette from "@/theme/palette.json";
import { useAppColorScheme } from "@/theme/use-app-color-scheme";

export function LibrarySheet({
  title,
  subtitle,
  visible,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const theme = useAppColorScheme() === "dark" ? palette.dark : palette.light;
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close library menu"
          onPress={onClose}
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: theme.scrim }}
        />
        <View
          accessibilityViewIsModal
          className="max-h-[85%] gap-4 rounded-t-[28px] border border-border bg-surface px-5 pt-4 dark:border-border-dark dark:bg-surface-dark"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
          <View className="items-center">
            <View className="h-1 w-9 rounded-full bg-border dark:bg-border-dark" />
          </View>
          <View className="flex-row items-center justify-between gap-3">
            <View className="min-w-0 flex-1 gap-0.5">
              <Text numberOfLines={2} className="font-display text-xl font-bold text-ink dark:text-ink-dark">{title}</Text>
              {subtitle ? <Text numberOfLines={2} className="font-sans text-sm text-secondary dark:text-secondary-dark">{subtitle}</Text> : null}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Close library menu" onPress={onClose} className="h-11 w-11 items-center justify-center rounded-full">
              {subtitle ? <Ionicons name="close" size={24} color={theme.secondary} /> : (
                <Text className="font-display text-sm font-semibold text-accent dark:text-accent-dark">Done</Text>
              )}
            </Pressable>
          </View>
          {subtitle ? <View className="border-b border-border dark:border-border-dark" /> : null}
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-3 pb-2">
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function LibrarySheetOption({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      className={`min-h-12 justify-center rounded-xl px-4 active:opacity-70 ${selected ? "bg-accent/10 dark:bg-accent-dark/10" : "bg-elevated dark:bg-elevated-dark"}`}
    >
      <Text className={`font-display text-base font-semibold ${selected ? "text-accent dark:text-accent-dark" : "text-ink dark:text-ink-dark"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
