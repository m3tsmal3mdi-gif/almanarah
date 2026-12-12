import { Platform, Pressable, StyleSheet } from "react-native";

import { veil } from "../theme/tokens";

export interface BackdropProps {
  onPress: () => void;
  /** Spoken name of the press-to-close area. */
  label: string;
  testID?: string;
}

/**
 * The single veil behind every overlay of the client: bottom sheets and menus (central core,
 * article 5). The page behind stays visible but blurred, not darkened (12-12-2026). Native
 * platforms have no backdrop blur, so they keep the light veil alone.
 */
export function Backdrop({ onPress, label, testID }: BackdropProps) {
  return (
    <Pressable
      style={styles.backdrop}
      onPress={onPress}
      accessibilityLabel={label}
      aria-hidden
      tabIndex={-1}
      importantForAccessibility="no"
      testID={testID}
    />
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: veil.color,
    ...(Platform.OS === "web"
      ? ({ backdropFilter: `blur(${String(veil.blur)}px)` } as object)
      : {}),
  },
});
