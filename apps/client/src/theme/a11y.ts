import { StyleSheet } from "react-native";

/**
 * The client's single visually hidden style: not seen, still announced by screen readers and
 * reachable by the keyboard (the usual clip technique; central core, article 11 bis).
 */
export const a11y = StyleSheet.create({
  visuallyHidden: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    opacity: 0,
  },
});
