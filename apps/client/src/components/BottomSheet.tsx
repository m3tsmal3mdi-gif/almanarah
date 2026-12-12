import { useState, type ReactNode } from "react";
import {
  Animated,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { breakpoints, colors, radius, shadow, space } from "../theme/tokens";
import { AppText } from "./AppText";
import { Backdrop } from "./Backdrop";
import { Button } from "./Button";
import { useOverlay } from "./overlay";

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  /** Label of the close button. */
  closeLabel?: string;
}

/**
 * The client's single bottom sheet, for short tasks and limited details (article 28, central core
 * article 11 bis). It rises from the bottom edge on every device, as in the approved design
 * (12-12-2026); on wide screens it keeps a readable width, centred. The blurred veil and the sheet
 * arrive and leave together in one rhythm (`useOverlay`).
 * It closes with the close button, a press outside it, the Android back button, or Escape on web.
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
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });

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
          testID="bottom-sheet"
          style={[
            styles.sheet,
            { paddingBottom: space.lg + insets.bottom, transform: [{ translateY }] },
          ]}
        >
          <View style={styles.grip} aria-hidden />
          <AppText variant="heading">{visible ? title : shown.title}</AppText>
          {/* Long content scrolls inside the sheet; the title and close button stay. */}
          <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
            {visible ? children : shown.children}
          </ScrollView>
          <Button label={closeLabel} onPress={onClose} variant="secondary" />
        </Animated.View>
      </View>
    </Modal>
  );
}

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
