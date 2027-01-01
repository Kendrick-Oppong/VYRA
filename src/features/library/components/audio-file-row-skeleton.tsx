import palette from "@/theme/palette.json";
import { StyleSheet, View } from "react-native";

type SkeletonTheme = typeof palette.dark;

export function AudioFileRowSkeletons({
  theme,
  count,
}: {
  theme: SkeletonTheme;
  count: number;
}) {
  return (
    <View>
      {Array.from({ length: count }, (_, index) => (
        <View key={index}>
          <View style={styles.row}>
            <View
              style={[
                styles.artwork,
                { backgroundColor: theme.elevated },
              ]}
            />
            <View style={styles.copy}>
              <View
                style={[
                  styles.title,
                  { backgroundColor: theme.border },
                ]}
              />
              <View
                style={[
                  styles.subtitle,
                  { backgroundColor: theme.border },
                ]}
              />
            </View>
            <View style={styles.action}>
              {[0, 1, 2].map((dot) => (
                <View
                  key={dot}
                  style={[styles.dot, { backgroundColor: theme.muted }]}
                />
              ))}
            </View>
          </View>
          {index < count - 1 ? (
            <View style={[styles.separator, { backgroundColor: theme.border }]} />
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  artwork: {
    width: 56,
    height: 56,
    borderRadius: 12,
  },
  copy: {
    flex: 1,
    gap: 7,
  },
  title: {
    width: "61%",
    height: 15,
    borderRadius: 6,
  },
  subtitle: {
    width: "43%",
    height: 13,
    borderRadius: 6,
  },
  action: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 8,
  },
});
