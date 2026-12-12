import { useEffect, useState } from "react";
import { Animated, Easing, Platform } from "react-native";

import { useReducedMotion } from "../theme/motion";
import { motion } from "../theme/tokens";

const easing = Easing.bezier(0.22, 0.61, 0.36, 1);

/**
 * The single motion of the client's overlays, the bottom sheet and the dropdown (central core,
 * article 11 bis). `progress` runs from 0 (hidden) to 1 (shown) in one even rhythm, so the
 * blurred veil and the panel arrive together. The overlay stays mounted while it leaves, then
 * `mounted` turns false. When the user asked to reduce motion it appears and leaves at once.
 */
export function useOverlay(visible: boolean): { mounted: boolean; progress: Animated.Value } {
  const reducedMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const [mounted, setMounted] = useState(visible);

  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    if (reducedMotion !== false) {
      progress.setValue(visible ? 1 : 0);
      if (!visible) setMounted(false);
      return;
    }
    const run = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: motion.overlayDuration,
      easing,
      useNativeDriver: Platform.OS !== "web",
    });
    run.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => {
      run.stop();
    };
  }, [visible, mounted, reducedMotion, progress]);

  return { mounted, progress };
}
