import { Pressable, StyleSheet, View } from "react-native";

import { colors, radius, shadow, space } from "../theme/tokens";
import { AppText } from "./AppText";

export interface TabItem<K extends string> {
  key: K;
  label: string;
}

export interface TabsProps<K extends string> {
  items: readonly TabItem<K>[];
  selected: K;
  onChange: (key: K) => void;
  /** Each tab's test id is `<testIDPrefix>-<key>`. */
  testIDPrefix: string;
}

/**
 * The client's single row of tabs inside a bottom sheet (central core, article 11 bis): the
 * student's stage sheet and the owner's sections. The selected tab is a raised light pill.
 */
export function Tabs<K extends string>({ items, selected, onChange, testIDPrefix }: TabsProps<K>) {
  return (
    <View style={styles.tabs} role="tablist">
      {items.map((item) => {
        const on = item.key === selected;
        return (
          <Pressable
            key={item.key}
            role="tab"
            aria-selected={on}
            accessibilityState={{ selected: on }}
            testID={`${testIDPrefix}-${item.key}`}
            onPress={() => {
              onChange(item.key);
            }}
            style={[styles.tab, on && styles.tabOn]}
          >
            <AppText variant="label" tone={on ? "default" : "muted"} style={styles.label}>
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    backgroundColor: colors.warningSurface,
    borderRadius: radius.lg,
    padding: space.xs,
    gap: space.xs,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: space.sm,
    paddingHorizontal: space.xs,
    borderRadius: radius.md,
  },
  tabOn: { backgroundColor: colors.surface, boxShadow: shadow.sm },
  label: { textAlign: "center" },
});
