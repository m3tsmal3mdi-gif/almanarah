import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, BottomSheet } from "../components";
import { subjectsById, type Plan, type PlanStage, type PlanSubject } from "../plan/plan";
import { borderWidth, colors, opacity, radius, shadow, space } from "../theme/tokens";
import { EmptyRow } from "./EmptyRow";
import { Icon } from "./icons";
import { termsBySubject, type StudentProgress } from "./progress";
import { Bar, Ring } from "./Ring";
import { studentTexts } from "./student-texts";

type Tab = "plan" | "departments" | "term";

const texts = studentTexts.stageSheet;

/**
 * A stage's details in the bottom sheet (supervisor's notes, 12-12-2026): its study plan year by
 * year, its departments with their subjects, and the departments of the current term only.
 * Progress rings and bars show the student's progress when there is any, «—» otherwise.
 */
export function StageSheet({
  plan,
  stage,
  progress,
  onClose,
}: {
  plan: Plan;
  stage: PlanStage | null;
  progress: StudentProgress | null;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>("departments");
  useEffect(() => {
    if (stage !== null) setTab("departments");
  }, [stage]);
  return (
    <BottomSheet visible={stage !== null} onClose={onClose} title={stage?.name ?? ""}>
      {stage === null ? null : stage.years.length === 0 ? (
        <EmptyRow />
      ) : (
        <View style={styles.body}>
          <Tabs tab={tab} onChange={setTab} />
          {tab === "plan" ? (
            <YearTables plan={plan} stage={stage} />
          ) : tab === "departments" ? (
            <Departments plan={plan} stage={stage} progress={progress} />
          ) : (
            <ThisTerm plan={plan} stage={stage} progress={progress} />
          )}
        </View>
      )}
    </BottomSheet>
  );
}

export function Tabs({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  const items: readonly { key: Tab; label: string }[] = [
    { key: "plan", label: texts.tabPlan },
    { key: "departments", label: texts.tabDepartments },
    { key: "term", label: texts.tabTerm },
  ];
  return (
    <View style={styles.tabs} role="tablist">
      {items.map((item) => {
        const selected = item.key === tab;
        return (
          <Pressable
            key={item.key}
            role="tab"
            aria-selected={selected}
            accessibilityState={{ selected }}
            testID={`stage-tab-${item.key}`}
            onPress={() => {
              onChange(item.key);
            }}
            style={[styles.tab, selected && styles.tabOn]}
          >
            <AppText variant="label" tone={selected ? "default" : "muted"}>
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The departments of a stage, each with the subjects offered in it (optionally in one term). */
function Departments({
  plan,
  stage,
  progress,
  only,
}: {
  plan: Plan;
  stage: PlanStage;
  progress: StudentProgress | null;
  only?: ReadonlySet<string>;
}) {
  const spans = useMemo(() => termsBySubject(stage), [stage]);
  const totalTerms = stage.years.flatMap((year) => year.terms).length;
  const departments = plan.departments
    .map((department) => ({
      ...department,
      subjects: department.subjects.filter(
        (subject) => spans.has(subject.id) && (only === undefined || only.has(subject.id)),
      ),
    }))
    .filter((department) => department.subjects.length > 0);
  if (departments.length === 0) return <EmptyRow />;
  return (
    <View style={styles.list}>
      {departments.map((department, index) => (
        <DepartmentCard
          key={department.id}
          name={department.name}
          subjects={department.subjects}
          initiallyOpen={index === 0}
          progress={progress}
          span={(subject) => spanLabel(spans.get(subject.id) ?? 0, totalTerms)}
        />
      ))}
    </View>
  );
}

function DepartmentCard({
  name,
  subjects,
  initiallyOpen,
  progress,
  span,
}: {
  name: string;
  subjects: PlanSubject[];
  initiallyOpen: boolean;
  progress: StudentProgress | null;
  span: (subject: PlanSubject) => string;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const percent =
    progress === null
      ? null
      : Math.round(
          subjects.reduce((sum, subject) => sum + (progress.subjects[subject.id] ?? 0), 0) /
            subjects.length,
        );
  return (
    <View style={styles.card} testID="department-card">
      <Pressable
        role="button"
        aria-expanded={open}
        accessibilityState={{ expanded: open }}
        onPress={() => {
          setOpen(!open);
        }}
        style={({ pressed }) => [styles.cardHead, pressed && styles.pressed]}
      >
        <Ring percent={percent === 0 ? null : percent} />
        <View style={styles.flex}>
          <AppText variant="heading">{name}</AppText>
          <AppText variant="caption" tone="muted">
            {studentTexts.stage.subjects(subjects.length)}
          </AppText>
        </View>
        <View style={open ? styles.chevronOpen : styles.chevronClosed}>
          <Icon name="chevron" color={colors.textMuted} />
        </View>
      </Pressable>
      {open
        ? subjects.map((subject) => {
            const value = progress?.subjects[subject.id] ?? null;
            return (
              <View key={subject.id} style={styles.subject}>
                <View style={styles.subjectHead}>
                  <View style={styles.flex}>
                    <AppText>{subject.name}</AppText>
                    <AppText variant="caption" tone="muted">
                      {span(subject)}
                    </AppText>
                  </View>
                  <AppText variant="caption" style={styles.percent}>
                    {value === null || value === 0 ? "—" : `${String(value)}%`}
                  </AppText>
                </View>
                <Bar percent={value} />
              </View>
            );
          })
        : null}
    </View>
  );
}

/** The departments and subjects of the student's current term. */
function ThisTerm({
  plan,
  stage,
  progress,
}: {
  plan: Plan;
  stage: PlanStage;
  progress: StudentProgress | null;
}) {
  const place = stage.years
    .flatMap((year) => year.terms.map((term) => ({ year, term })))
    .find(({ term }) => term.id === progress?.currentTermId);
  if (place === undefined) return <EmptyRow />;
  const only = new Set(place.term.offerings.map((offering) => offering.subjectId));
  return (
    <View style={styles.list}>
      <AppText variant="label" tone="warning">
        {`${place.year.name} · ${place.term.name}`}
      </AppText>
      <Departments plan={plan} stage={stage} progress={progress} only={only} />
    </View>
  );
}

/** The plan year by year: each year's subjects, with a mark under each term that teaches them. */
function YearTables({ plan, stage }: { plan: Plan; stage: PlanStage }) {
  const subjects = subjectsById(plan);
  return (
    <View style={styles.list}>
      {stage.years.map((year, index) => (
        <YearTable
          key={year.id}
          name={year.name}
          initiallyOpen={index === 0}
          terms={year.terms.map((term) => ({
            id: term.id,
            name: term.name,
            subjects: new Set(term.offerings.map((offering) => offering.subjectId)),
          }))}
          rows={plan.departments.flatMap((department) =>
            department.subjects
              .filter((subject) =>
                year.terms.some((term) =>
                  term.offerings.some((offering) => offering.subjectId === subject.id),
                ),
              )
              .map((subject) => subjects.get(subject.id) ?? subject),
          )}
        />
      ))}
    </View>
  );
}

function YearTable({
  name,
  terms,
  rows,
  initiallyOpen,
}: {
  name: string;
  terms: { id: string; name: string; subjects: ReadonlySet<string> }[];
  rows: PlanSubject[];
  initiallyOpen: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <View style={styles.card} testID="year-table">
      <Pressable
        role="button"
        aria-expanded={open}
        accessibilityState={{ expanded: open }}
        onPress={() => {
          setOpen(!open);
        }}
        style={({ pressed }) => [styles.cardHead, pressed && styles.pressed]}
      >
        <View style={styles.flex}>
          <AppText variant="heading">{name}</AppText>
          <AppText variant="caption" tone="muted">
            {studentTexts.stage.subjects(rows.length)}
          </AppText>
        </View>
        <View style={open ? styles.chevronOpen : styles.chevronClosed}>
          <Icon name="chevron" color={colors.textMuted} />
        </View>
      </Pressable>
      {open ? (
        <View>
          <View style={[styles.row, styles.headRow]}>
            <AppText variant="caption" tone="muted" style={styles.flex}>
              {texts.subject}
            </AppText>
            {terms.map((term) => (
              <AppText key={term.id} variant="caption" tone="muted" style={styles.mark}>
                {term.name}
              </AppText>
            ))}
          </View>
          {rows.map((subject) => (
            <View key={subject.id} style={styles.row}>
              <AppText variant="caption" style={styles.flex}>
                {subject.name}
              </AppText>
              {terms.map((term) => (
                <AppText key={term.id} style={[styles.mark, styles.check]}>
                  {term.subjects.has(subject.id) ? "✓" : ""}
                </AppText>
              ))}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** «مستمر» for a subject taught in every term of the stage, otherwise how many terms. */
function spanLabel(count: number, total: number): string {
  if (count >= total && total > 1) return texts.continuous;
  if (count === 1) return texts.oneTerm;
  return studentTexts.stage.terms(count);
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: opacity.pressed },
  body: { gap: space.md },
  list: { gap: space.md },
  tabs: {
    flexDirection: "row",
    backgroundColor: colors.warningSurface,
    borderRadius: radius.lg,
    padding: space.xs,
    gap: space.xs,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: space.sm,
    borderRadius: radius.md,
  },
  tabOn: { backgroundColor: colors.surface, boxShadow: shadow.sm },
  card: {
    borderRadius: radius.lg,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  cardHead: { flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md },
  chevronOpen: { transform: [{ rotate: "90deg" }] },
  chevronClosed: { transform: [{ rotate: "-90deg" }] },
  subject: {
    gap: space.xs,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border,
  },
  subjectHead: { flexDirection: "row", alignItems: "center", gap: space.sm },
  percent: { minWidth: 36, textAlign: "left" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
    paddingVertical: space.xs,
    paddingHorizontal: space.md,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border,
  },
  headRow: { backgroundColor: colors.warningSurface },
  mark: { width: 52, textAlign: "center" },
  check: { color: colors.primary },
});
