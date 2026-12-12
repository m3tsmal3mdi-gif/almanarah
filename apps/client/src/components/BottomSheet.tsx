import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { a11y } from "../theme/a11y";
import { breakpoints, colors, radius, shadow, space } from "../theme/tokens";
import { AppText } from "./AppText";
import { Backdrop } from "./Backdrop";
import { useOverlay } from "./overlay";

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  /** Name of the close button that only screen readers and keyboards find. */
  closeLabel?: string;
}

/**
 * The client's single bottom sheet, for short tasks and limited details (article 28, central core
 * article 11 bis). It rises from the bottom edge on every device, as in the approved design
 * (12-12-2026); on wide screens it keeps a readable width, centred. The blurred veil and the sheet
 * arrive and leave together in one rhythm (`useOverlay`).
 * It has no close button (12-12-2026): it closes when its grip or title is dragged down, on a press
 * outside it, the Android back button, Escape on web, the VoiceOver escape gesture, or a close
 * button that only screen readers and keyboards find.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  closeLabel = "إغلاق",
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { mounted, progress } = useOverlay(visible);
  const isWeb = Platform.OS === "web";
  // While the sheet leaves, its owner has usually cleared what it showed: keep the last content
  // so the sheet slides away whole rather than empty.
  const [shown, setShown] = useState({ title, children });
  if (visible && (shown.title !== title || shown.children !== children)) {
    setShown({ title, children });
  }
  // Dragging the grip down follows the finger; far or fast enough, the sheet closes.
  const [drag] = useState(() => new Animated.Value(0));
  const [dragger] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        drag.setValue(Math.max(0, g.dy));
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > closeDistance || g.vy > closeSpeed) {
          closeRef.current();
        } else {
          Animated.spring(drag, {
            toValue: 0,
            useNativeDriver: Platform.OS !== "web",
          }).start();
        }
      },
    }),
  );
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  // The next opening starts from the resting place.
  useEffect(() => {
    if (!mounted) drag.setValue(0);
  }, [mounted, drag]);
  const translateY = Animated.add(
    progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }),
    drag,
  );

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      testID="bottom-sheet-modal"
      // On the web, react-native-web renders Modal itself as the dialog element (role="dialog",
      // aria-modal) and passes this name to it.
      aria-label={title}
    >
      <View style={styles.root}>
        <Backdrop
          visible={visible}
          progress={progress}
          onPress={onClose}
          label={closeLabel}
          testID="bottom-sheet-backdrop"
        />
        <Animated.View
          // Native platforms have no dialog element of their own, so the sheet is the dialog
          // there. On the web the Modal above already is, and a second one would be nested.
          role={isWeb ? undefined : "dialog"}
          aria-modal={isWeb ? undefined : true}
          aria-label={isWeb ? undefined : title}
          accessibilityViewIsModal
          // iOS VoiceOver's escape gesture.
          onAccessibilityEscape={onClose}
          testID="bottom-sheet"
          style={[
            styles.sheet,
            { paddingBottom: space.lg + insets.bottom, transform: [{ translateY }] },
          ]}
        >
          {/* The grip and the title: dragging them down closes the sheet. */}
          {/*
            Screen readers and keyboards cannot drag: a close button only they find (article 23),
            first in the sheet. It shows nothing on screen (12-12-2026).
          */}
          <Pressable
            role="button"
            accessibilityLabel={closeLabel}
            onPress={onClose}
            style={a11y.visuallyHidden}
            testID="bottom-sheet-close"
          />
          <View style={styles.top} {...dragger.panHandlers}>
            <View style={styles.gripArea} testID="bottom-sheet-grip">
              <View style={styles.grip} />
            </View>
            <AppText variant="heading">{visible ? title : shown.title}</AppText>
          </View>
          {/* Long content scrolls inside the sheet; the grip and title stay. */}
          <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
            {visible ? children : shown.children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

/** Pixels or speed of a downward drag that close the sheet. */
const closeDistance = 80;
const closeSpeed = 0.5;

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end", alignItems: "center" },
  sheet: {
    width: "100%",
    maxWidth: breakpoints.tablet,
    maxHeight: "90%",
    backgroundColor: colors.surface,
    padding: space.lg,
    paddingTop: space.sm,
    gap: space.md,
    borderTopStartRadius: radius.xl,
    borderTopEndRadius: radius.xl,
    boxShadow: shadow.md,
  },
  // The handle at the top edge that marks a sheet risen from below.
  // A wide, tall touch area around the small grip, easy to catch with a finger.
  top: { gap: space.md },
  gripArea: {
    alignSelf: "stretch",
    alignItems: "center",
    paddingVertical: space.sm,
    marginBottom: -space.sm,
  },
  grip: {
    alignSelf: "center",
    width: space.xxl,
    height: space.xs,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  scroll: { flexGrow: 0 },
  body: { gap: space.sm },
});
