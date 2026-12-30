import type { ReactNode } from "react";
import { Link, type Href } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

type PlaceholderLink = {
  href: Href;
  title: string;
  description: string;
};

type PlaceholderScreenProps = {
  eyebrow: string;
  title: string;
  description: string;
  links?: PlaceholderLink[];
  children?: ReactNode;
};

export function PlaceholderScreen({
  eyebrow,
  title,
  description,
  links = [],
  children,
}: PlaceholderScreenProps) {
  return (
    <ScrollView
      className="flex-1 bg-canvas dark:bg-canvas-dark"
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className="gap-7 px-5 pb-10 pt-6">
        <View className="gap-3">
          <Text className="font-medium text-xs uppercase tracking-[0.18em] text-accent dark:text-accent-dark">
            {eyebrow}
          </Text>
          <Text className="font-display text-3xl leading-tight text-ink dark:text-ink-dark">
            {title}
          </Text>
          <Text className="font-sans text-base leading-6 text-secondary dark:text-secondary-dark">
            {description}
          </Text>
        </View>

        <View className="gap-3 rounded-3xl border border-border bg-surface p-5 dark:border-border-dark dark:bg-surface-dark">
          <Text className="font-display text-lg text-ink dark:text-ink-dark">
            A screen is ready for this
          </Text>
          <Text className="font-sans text-sm leading-5 text-muted dark:text-muted-dark">
            This is a navigable placeholder. The music features will be built
            here next.
          </Text>
        </View>

        {links.length > 0 && (
          <View className="gap-3">
            <Text className="font-display text-lg text-ink dark:text-ink-dark">
              Explore the structure
            </Text>
            {links.map((link) => (
              <Link key={link.title} href={link.href} asChild>
                <Pressable
                  accessibilityRole="button"
                  className="gap-1 rounded-2xl border border-border bg-surface px-4 py-4 active:opacity-75 dark:border-border-dark dark:bg-surface-dark"
                >
                  <Text className="font-display text-base text-ink dark:text-ink-dark">
                    {link.title}
                  </Text>
                  <Text className="font-sans text-sm leading-5 text-muted dark:text-muted-dark">
                    {link.description}
                  </Text>
                </Pressable>
              </Link>
            ))}
          </View>
        )}

        {children}
      </View>
    </ScrollView>
  );
}
