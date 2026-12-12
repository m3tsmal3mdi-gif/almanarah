import type { ReactNode } from "react";
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useDeviceClass } from "../theme/layout";
import { breakpoints, colors, radius, shadow, space } from "../theme/tokens";
import { AppText } from "./AppText";
import { Button } from "./Button";

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  /** Label of the close button. */
  closeLabel?: string;
}

/**
 * The only sheet/dialog of the client, for short tasks and limited details (article 28).
 * On phones it rises from the bottom edge; on tablets and desktops the same component is shown as
 * a centred dialog, which suits the wider screen (article 30).
 * It closes with the close button, a press outside it, the Android back button, or Escape on web.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  closeLabel = "إغلاق",
}: BottomSheetProps) {
  const deviceClass = useDeviceClass();
  const insets = useSafeAreaInsets();
  const isPhone = deviceClass === "phone";
  const isWeb = Platform.OS === "web";

  return (
    <Modal
      visible={visible}
      transparent
      animationType={isPhone ? "slide" : "fade"}
      onRequestClose={onClose}
      statusBarTranslucent
      testID="bottom-sheet-modal"
      // On the web, react-native-web renders Modal itself as the dialog element (role="dialog",
      // aria-modal) and passes this name to it.
      aria-label={title}
    >
      <View style={[styles.root, isPhone ? styles.rootPhone : styles.rootWide]}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityLabel={closeLabel}
          aria-hidden
          tabIndex={-1}
          importantForAccessibility="no"
          testID="bottom-sheet-backdrop"
        />
        <View
          // Native platforms have no dialog element of their own, so the sheet is the dialog
          // there. On the web the Modal above already is, and a second one would be nested.
          role={isWeb ? undefined : "dialog"}
          aria-modal={isWeb ? undefined : true}
          aria-label={isWeb ? undefined : title}
          accessibilityViewIsModal
          testID="bottom-sheet"
          style={[
            styles.sheet,
            isPhone
              ? [styles.sheetPhone, { paddingBottom: space.lg + insets.bottom }]
              : styles.sheetWide,
          ]}
        >
          <AppText variant="heading">{title}</AppText>
          {/* Long content scrolls inside the sheet; the title and close button stay. */}
          <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
            {children}
          </ScrollView>
          <Button label={closeLabel} onPress={onClose} variant="secondary" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  rootPhone: { justifyContent: "flex-end" },
  rootWide: { justifyContent: "center", alignItems: "center", padding: space.xl },
  // The page behind stays visible but blurred, not darkened (supervisor's notes, 12-12-2026).
  // Native platforms have no backdrop blur, so they keep a light veil.
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(250, 246, 236, 0.35)",
    ...(Platform.OS === "web" ? ({ backdropFilter: "blur(6px)" } as object) : {}),
  },
  sheet: {
    maxHeight: "90%",
    backgroundColor: colors.surface,
    padding: space.lg,
    gap: space.md,
    boxShadow: shadow.md,
  },
  sheetPhone: {
    width: "100%",
    borderTopStartRadius: radius.lg,
    borderTopEndRadius: radius.lg,
  },
  sheetWide: { width: "100%", maxWidth: breakpoints.tablet, borderRadius: radius.lg },
  scroll: { flexGrow: 0 },
  body: { gap: space.sm },
});
