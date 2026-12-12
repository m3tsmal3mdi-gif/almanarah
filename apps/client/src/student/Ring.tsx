import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { AppText } from "../components";
import { colors, fontFamily, fontSize } from "../theme/tokens";

const DIMENSION = 48;
const STROKE = 4;

/** A completion ring with its percentage, or «—» when there is no progress to show. */
export function Ring({ percent }: { percent: number | null }) {
  const radius = (DIMENSION - STROKE) / 2;
  const length = 2 * Math.PI * radius;
  const value = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  return (
    <View style={styles.ring}>
      <Svg width={DIMENSION} height={DIMENSION} aria-hidden>
        <Circle
          cx={DIMENSION / 2}
          cy={DIMENSION / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={STROKE}
          fill="none"
        />
        {value === 0 ? null : (
          <Circle
            cx={DIMENSION / 2}
            cy={DIMENSION / 2}
            r={radius}
            stroke={value === 100 ? colors.primary : colors.accent}
            strokeWidth={STROKE}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${String(length)} ${String(length)}`}
            strokeDashoffset={length * (1 - value / 100)}
            transform={`rotate(-90 ${String(DIMENSION / 2)} ${String(DIMENSION / 2)})`}
          />
        )}
      </Svg>
      <AppText style={styles.label}>{percent === null ? "—" : `${String(value)}%`}</AppText>
    </View>
  );
}

/** A thin completion bar; empty without progress. */
export function Bar({ percent, color }: { percent: number | null; color?: string }) {
  const value = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  return (
    <View style={styles.track}>
      <View
        style={[
          styles.fill,
          {
            width: `${String(value)}%`,
            backgroundColor: color ?? (value === 100 ? colors.primary : colors.accent),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { width: DIMENSION, height: DIMENSION, alignItems: "center", justifyContent: "center" },
  label: {
    position: "absolute",
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xs,
    color: colors.text,
  },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3 },
});
