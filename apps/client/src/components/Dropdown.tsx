import type { ReactNode } from "react";
import { Animated, Modal, Platform, StyleSheet, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, radius, shadow, size, space } from "../theme/tokens";
import { Backdrop } from "./Backdrop";
import { useOverlay } from "./overlay";

export interface DropdownProps {
  open: boolean;
  onClose: () => void;
  /** Spoken name of the press-to-close area. */
  closeLabel: string;
  /**
   * The header end it drops from: `start` under ☰ (the right in RTL), `end` under the bell (the
   * left in RTL).
   */
  side: "start" | "end";
  testID?: string;
  /** Role of the panel: a menu of choices, or a plain region such as the notifications list. */
  role?: "menu" | "region";
  label?: string;
  children: ReactNode;
}

/**
 * The client's single dropdown from the header (central core, article 11 bis): the ☰ menu and the
 * notifications. It is not a bottom sheet (12-12-2026). It shares the blurred veil and the motion
 * of the bottom sheet, and drops a little into place.
 */
export function Dropdown({
  open,
  onClose,
  closeLabel,
  side,
  testID,
  role = "menu",
  label,
  children,
}: DropdownProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { mounted, progress } = useOverlay(open);
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [-space.sm, 0] });
  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      <Backdrop
        visible={open}
        progress={progress}
        onPress={onClose}
        label={closeLabel}
        testID={testID === undefined ? undefined : `${testID}-backdrop`}
      />
      <Animated.View
        style={[
          styles.panel,
          edge(side),
          {
            top: insets.top + space.xxl + space.lg,
            width: Math.min(size.dropdown, width - 2 * space.md),
            opacity: progress,
            transform: [{ translateY }],
          },
        ]}
        testID={testID}
        role={role}
        aria-label={label}
      >
        {children}
      </Animated.View>
    </Modal>
  );
}

/**
 * The panel's horizontal place. On the web the Modal is rendered outside the page's `dir="rtl"`
 * flow, where react-native-web resolves start/end from the left; the client is Arabic only
 * (article 19), so the start is the right there. Native platforms run in RTL and resolve start/end
 * themselves.
 */
function edge(side: "start" | "end") {
  if (Platform.OS !== "web") return side === "start" ? { start: space.md } : { end: space.md };
  return side === "start" ? { right: space.md } : { left: space.md };
}

const styles = StyleSheet.create({
  panel: {
    position: "absolute",
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingBottom: space.sm,
    overflow: "hidden",
    boxShadow: shadow.md,
  },
});
