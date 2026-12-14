import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { defaultStateTitles, Screen, StatePanel, type ScreenProps } from "../components";
import { useDeviceClass } from "../theme/layout";
import { space } from "../theme/tokens";

/**
 * A page inside the portal shell. The header pads the top inset; on phones the bottom
 * navigation pads the bottom one, so the page pads only what is left.
 */
export function PortalPage(props: Omit<ScreenProps, "edges">) {
  const phone = useDeviceClass() === "phone";
  return <Screen {...props} edges={phone ? ["left", "right"] : ["bottom", "left", "right"]} />;
}

/**
 * A manager's content as a portal page, or as a plain column inside a bottom sheet (the owner's
 * sections, 14-12-2026). One place decides, so every manager embeds the same way.
 */
export function PageOrPanel({
  embedded,
  children,
  ...page
}: Omit<ScreenProps, "edges"> & { embedded: boolean; children?: ReactNode }) {
  if (!embedded) return <PortalPage {...page}>{children}</PortalPage>;
  const status = page.status ?? "ready";
  return status === "ready" ? (
    <View style={styles.panel}>{children}</View>
  ) : (
    <StatePanel
      status={status}
      title={defaultStateTitles[status]}
      message={page.stateMessage}
      action={page.stateAction}
    />
  );
}

const styles = StyleSheet.create({
  panel: { gap: space.md },
});
