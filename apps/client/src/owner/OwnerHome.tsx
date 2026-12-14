import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useSession } from "../auth/session";
import { AppText, BottomSheet, Tabs, type TabItem } from "../components";
import { DepartmentsList, StagePlan } from "../plan/PlanDetails";
import { PlanStateView } from "../plan/PlanStateView";
import { usePlan } from "../plan/plan";
import { interfaceName } from "../portal/PortalHeader";
import { PortalPage } from "../portal/PortalPage";
import { ProfileDetails } from "../portal/ProfileDetails";
import { RegistrationsManager } from "../registrations/RegistrationsScreen";
import { EmptyRow } from "../student/EmptyRow";
import { Icon, type IconName } from "../student/icons";
import { studentTexts } from "../student/student-texts";
import { borderWidth, colors, opacity, radius, size, space } from "../theme/tokens";
import { SupervisionScreen } from "../supervision/SupervisionScreen";
import { supervisionTexts } from "../supervision/supervision-texts";
import { TeachingScreen } from "../teaching/TeachingScreen";
import { teachingTexts } from "../teaching/teaching-texts";
import { UsersManager } from "../users/UsersScreen";
import { ownerTexts as t, type OwnerSectionKey } from "./owner-texts";

type TabKey = keyof typeof t.tabs;

/** Each section's icon and tabs, in the supervisor's order (14-12-2026). */
const sections: readonly { key: OwnerSectionKey; icon: IconName; tabs: readonly TabKey[] }[] = [
  {
    key: "users",
    icon: "users",
    tabs: ["students", "teachers", "supervisors", "registrations"],
  },
  { key: "education", icon: "layers", tabs: ["time", "science"] },
  { key: "finance", icon: "chart", tabs: ["income", "expenses"] },
  { key: "messages", icon: "megaphone", tabs: ["notifications", "messages", "announcements"] },
  { key: "security", icon: "shield", tabs: ["account", "safety"] },
];

/**
 * The owner's interface (14-12-2026): one plain panel of five sections, no navigation bar. Each
 * section opens the single bottom sheet with its tabs. What is not built yet says
 * «لا توجد بيانات» (article 33) until its specification is approved.
 */
export function OwnerHome() {
  const [open, setOpen] = useState<OwnerSectionKey | null>(null);
  return (
    <PortalPage title={interfaceName("owner")} titleHidden>
      <View style={styles.list} role="list">
        {sections.map((section) => (
          <Pressable
            key={section.key}
            role="button"
            accessibilityLabel={t.sections[section.key].title}
            testID={`owner-section-${section.key}`}
            onPress={() => {
              setOpen(section.key);
            }}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <View style={styles.icon}>
              <Icon name={section.icon} color={colors.onPrimary} />
            </View>
            <View style={styles.flex}>
              <AppText variant="label">{t.sections[section.key].title}</AppText>
              <AppText variant="caption" tone="muted">
                {t.sections[section.key].description}
              </AppText>
            </View>
            <Icon name="chevron" color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
      <SectionSheet
        section={open}
        onClose={() => {
          setOpen(null);
        }}
      />
    </PortalPage>
  );
}

function SectionSheet({
  section,
  onClose,
}: {
  section: OwnerSectionKey | null;
  onClose: () => void;
}) {
  const tabs = sections.find((item) => item.key === section)?.tabs ?? [];
  const [tab, setTab] = useState<TabKey | null>(null);
  // Every opening starts on the section's first tab.
  useEffect(() => {
    if (section !== null) setTab(null);
  }, [section]);
  const current = tab !== null && tabs.includes(tab) ? tab : (tabs[0] ?? null);
  const items: TabItem<TabKey>[] = tabs.map((key) => ({ key, label: t.tabs[key] }));
  return (
    <BottomSheet
      visible={section !== null}
      onClose={onClose}
      title={section === null ? "" : t.sections[section].title}
    >
      {current === null ? null : (
        <View style={styles.body}>
          <Tabs items={items} selected={current} onChange={setTab} testIDPrefix="owner-tab" />
          <TabContent tab={current} />
        </View>
      )}
    </BottomSheet>
  );
}

function TabContent({ tab }: { tab: TabKey }) {
  const { request } = useSession();
  switch (tab) {
    case "students":
      return <UsersManager key={tab} request={request} role="student" embedded />;
    case "teachers":
      return <UsersManager key={tab} request={request} role="teacher" embedded />;
    case "supervisors":
      // The owner sets each supervisor's scope here (D-031).
      return (
        <View style={styles.body}>
          <UsersManager key={tab} request={request} role="supervisor" embedded />
          <AppText variant="heading">{supervisionTexts.title}</AppText>
          <SupervisionScreen embedded />
        </View>
      );
    case "registrations":
      return <RegistrationsManager request={request} embedded />;
    case "time":
    case "science":
      return <PlanTab tab={tab} />;
    case "account":
      return <ProfileDetails testID="owner-profile" />;
    default:
      return <EmptyRow />;
  }
}

/** The plan by time (stages, years, terms) or by science (departments, subjects, books). */
function PlanTab({ tab }: { tab: "time" | "science" }) {
  const { state, reload } = usePlan();
  return (
    <PlanStateView state={state} reload={reload}>
      {(plan) =>
        tab === "time" ? (
          plan.stages.length === 0 ? (
            <EmptyRow />
          ) : (
            plan.stages.map((stage) => (
              <View key={stage.id} style={styles.body}>
                <AppText variant="heading">{stage.name}</AppText>
                <StagePlan plan={plan} stage={stage} />
              </View>
            ))
          )
        ) : (
          <>
            {plan.departments.length === 0 ? (
              <EmptyRow />
            ) : (
              <DepartmentsList plan={plan} booksLabel={studentTexts.stageSheet.books} />
            )}
            {/* The owner assigns the subjects to teachers here (D-030). */}
            <AppText variant="heading">{teachingTexts.title}</AppText>
            <TeachingScreen embedded />
          </>
        )
      }
    </PlanStateView>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  body: { gap: space.md },
  flex: { flex: 1, gap: space.xs },
  pressed: { opacity: opacity.pressed },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
  },
  icon: {
    width: size.headerLogo,
    height: size.headerLogo,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
