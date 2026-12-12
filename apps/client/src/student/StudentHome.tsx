import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "../components";
import { PlanStateView } from "../plan/PlanStateView";
import { stageCounts, usePlan, type Plan, type PlanStage } from "../plan/plan";
import { PortalPage } from "../portal/PortalPage";
import { portalTexts } from "../portal/portal-texts";
import {
  borderWidth,
  colors,
  fontFamily,
  fontSize,
  opacity,
  radius,
  shadow,
  space,
} from "../theme/tokens";
import { useDeviceClass } from "../theme/layout";
import { EmptyRow } from "./EmptyRow";
import { Icon } from "./icons";
import { stageStatus, studentProgress, type StageStatus } from "./progress";
import { Bar } from "./Ring";
import { StageSheet } from "./StageSheet";
import { studentTexts } from "./student-texts";

/**
 * The student's single page (supervisor's notes, 12-12-2026): a card per stage, its details in
 * the bottom sheet, and the current tasks. The other modules open from the menu beside the
 * institute's name. Stages come from the plan entered in the system; progress is shown only when
 * there is some, and no task is invented (article 33).
 */
export function StudentHome() {
  const { state, reload } = usePlan();
  const [openStage, setOpenStage] = useState<PlanStage | null>(null);
  const wide = useDeviceClass() !== "phone";
  return (
    <PortalPage title={portalTexts.home.welcome} titleHidden>
      <PlanStateView state={state} reload={reload}>
        {(plan) => {
          const progress = studentProgress(plan);
          return (
            <>
              {plan.stages.length === 0 ? (
                <EmptyRow />
              ) : (
                <View style={[styles.stages, wide && styles.stagesWide]}>
                  {plan.stages.map((stage, index) => (
                    <StageCard
                      key={stage.id}
                      plan={plan}
                      wide={wide}
                      stage={stage}
                      number={index + 1}
                      status={stageStatus(stage, index, plan, progress)}
                      percent={progress?.stages[stage.id] ?? null}
                      onOpen={() => {
                        setOpenStage(stage);
                      }}
                    />
                  ))}
                </View>
              )}
              <StageSheet
                plan={plan}
                progress={progress}
                stage={openStage}
                onClose={() => {
                  setOpenStage(null);
                }}
              />
            </>
          );
        }}
      </PlanStateView>
      <View style={styles.card} testID="student-tasks">
        <AppText variant="heading">{studentTexts.tasks.title}</AppText>
        <EmptyRow />
      </View>
    </PortalPage>
  );
}

const statusColor: Record<StageStatus, string> = {
  done: colors.primary,
  current: colors.accent,
  upcoming: colors.borderStrong,
  unknown: colors.borderStrong,
};

function StageCard({
  plan,
  stage,
  number,
  wide,
  status,
  percent,
  onOpen,
}: {
  plan: Plan;
  stage: PlanStage;
  number: number;
  wide: boolean;
  status: StageStatus;
  percent: number | null;
  onOpen: () => void;
}) {
  const counts = stageCounts(stage, plan);
  const facts = [
    counts.years > 0 ? studentTexts.stage.years(counts.years) : null,
    counts.terms > 0 ? studentTexts.stage.terms(counts.terms) : null,
    counts.departments > 0 ? studentTexts.stage.departments(counts.departments) : null,
  ].filter((fact): fact is string => fact !== null);
  const done = status === "done";
  return (
    <View
      style={[
        styles.stageCard,
        status === "current" && styles.stageCardCurrent,
        wide && styles.stageCardWide,
      ]}
      testID={`stage-${stage.id}`}
    >
      <View style={styles.stageHead}>
        <View
          style={[
            styles.badge,
            done && styles.badgeDone,
            status === "current" && styles.badgeCurrent,
          ]}
          testID={`stage-badge-${status}`}
        >
          {done ? (
            <Icon name="check" color={colors.onPrimary} />
          ) : (
            <AppText style={styles.badgeText}>{String(number)}</AppText>
          )}
        </View>
        <View style={styles.flex}>
          <AppText variant="heading">{stage.name}</AppText>
          {stage.note === null ? null : <AppText tone="muted">{stage.note}</AppText>}
          {facts.length === 0 ? null : (
            <AppText variant="caption" tone="muted">
              {facts.join(" · ")}
            </AppText>
          )}
        </View>
        {status === "unknown" ? null : (
          <View style={[styles.pill, { borderColor: statusColor[status] }]}>
            <AppText variant="caption" style={{ color: statusColor[status] }}>
              {studentTexts.stage.status[status]}
            </AppText>
          </View>
        )}
      </View>
      {status === "unknown" ? null : (
        <View style={styles.progress}>
          <Bar percent={percent} color={statusColor[status]} />
          <AppText variant="caption" style={styles.percent}>
            {percent === null || percent === 0 ? "—" : `${String(percent)}%`}
          </AppText>
        </View>
      )}
      <Pressable
        role="button"
        accessibilityLabel={`${studentTexts.stage.details}: ${stage.name}`}
        onPress={onOpen}
        style={({ pressed }) => [styles.details, pressed && styles.pressed]}
      >
        <AppText variant="label">{studentTexts.stage.details}</AppText>
        <Icon name="chevron" color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xs },
  pressed: { opacity: opacity.pressed },
  stages: { gap: space.md },
  stagesWide: { flexDirection: "row", flexWrap: "wrap" },
  stageCardWide: { flexGrow: 1, flexBasis: 260 },
  stageCard: {
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.xl,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    boxShadow: shadow.sm,
  },
  stageCardCurrent: { borderColor: colors.accent },
  stageHead: { flexDirection: "row", gap: space.md, alignItems: "flex-start" },
  badge: {
    width: space.xxl,
    height: space.xxl,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  badgeDone: { backgroundColor: colors.primary },
  badgeCurrent: { backgroundColor: colors.warningSurface },
  badgeText: { fontFamily: fontFamily.bold, fontSize: fontSize.lg, color: colors.text },
  pill: {
    borderWidth: borderWidth.thin,
    borderRadius: radius.full,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
  },
  progress: { gap: space.xs },
  percent: { fontFamily: fontFamily.bold },
  details: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  card: {
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.xl,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
