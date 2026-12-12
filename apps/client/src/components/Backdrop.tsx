import { useEffect, useState } from "react";
import { Animated, Platform, Pressable, StyleSheet } from "react-native";

import { motion, veil } from "../theme/tokens";

export interface BackdropProps {
  /** Whether the overlay is shown; the veil arrives and leaves with it. */
  visible: boolean;
  /** The overlay's motion (`useOverlay`), from 0 (hidden) to 1 (shown). */
  progress: Animated.Value;
  onPress: () => void;
  /** Spoken name of the press-to-close area. */
  label: string;
  testID?: string;
}

const isWeb = Platform.OS === "web";

/**
 * The single veil behind every overlay of the client: bottom sheets and dropdowns (central core,
 * article 11 bis). The page behind stays visible but blurred, not darkened (12-12-2026).
 *
 * On the web the blur itself grows from none to `veil.blur` in the overlay's rhythm: fading an
 * already blurred layer shows a faint blur that suddenly sharpens. Native platforms have no
 * backdrop blur, so the light veil fades in with the overlay's progress.
 */
export function Backdrop({ visible, progress, onPress, label, testID }: BackdropProps) {
  // On the web the veil starts clear and changes on the next frame, so the transition runs.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!isWeb) return;
    const frame = requestAnimationFrame(() => {
      setShown(visible);
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [visible]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, isWeb ? null : { opacity: progress }]}>
      <Pressable
        style={[styles.backdrop, isWeb ? (shown ? styles.webShown : styles.webHidden) : null]}
        onPress={onPress}
        accessibilityLabel={label}
        aria-hidden
        tabIndex={-1}
        importantForAccessibility="no"
        testID={testID}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: veil.color,
  },
  webHidden: {
    backgroundColor: "transparent",
    backdropFilter: "blur(0px)",
    transitionProperty: "backdrop-filter, background-color",
    transitionDuration: `${String(motion.overlayDuration)}ms`,
    transitionTimingFunction: "ease-out",
  },
  webShown: {
    backdropFilter: `blur(${String(veil.blur)}px)`,
    transitionProperty: "backdrop-filter, background-color",
    transitionDuration: `${String(motion.overlayDuration)}ms`,
    transitionTimingFunction: "ease-out",
  },
});
