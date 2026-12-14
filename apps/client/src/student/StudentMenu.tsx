import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Dropdown } from "../components";
import { EmptyRow } from "./EmptyRow";
import { interfaceName } from "../portal/PortalHeader";
import { usePortal } from "../portal/PortalLayout";
import { borderWidth, colors, fontFamily, opacity, radius, size, space } from "../theme/tokens";
import { Icon, type IconName } from "./icons";
import { studentTexts, type ModuleKey } from "./student-texts";

const icons: Record<ModuleKey, IconName> = {
  profile: "user",
  attendance: "attend",
  exams: "exams",
};

/** The student's menu entries, in the supervisor's order (12-12-2026). */
export const studentModules: readonly ModuleKey[] = ["profile", "attendance", "exams"];

/**
 * The menu that opens from ☰ beside the institute's name, after the supervisor's design file:
 * the student's card, then the modules. Each opens in the bottom sheet.
 */
export function StudentMenu({
  open,
  onClose,
  onChoose,
  onSignOut,
  subtitle,
  modules = studentModules,
}: {
  open: boolean;
  /** The entries before sign-out: the owner's menu holds the profile only (14-12-2026). */
  modules?: readonly ModuleKey[];
  onClose: () => void;
  onChoose: (module: ModuleKey) => void;
  onSignOut: () => void;
  /** Under the name: «طالب — المرحلة التكوينية» when the current stage is known. */
  subtitle: string;
}) {
  const { session } = usePortal();
  const name = session.name ?? interfaceName(session.role);
  return (
    <Dropdown
      open={open}
      onClose={onClose}
      closeLabel={studentTexts.menu.open}
      side="start"
      testID="student-menu"
    >
      <View style={styles.card}>
        <View style={styles.avatar}>
          <AppText style={styles.avatarText}>{name.charAt(0)}</AppText>
        </View>
        <View style={styles.flex}>
          <AppText variant="label" numberOfLines={1}>
            {name}
          </AppText>
          <AppText variant="caption" tone="muted">
            {subtitle}
          </AppText>
        </View>
      </View>
      {modules
        .map((key) => ({ key, icon: icons[key] }))
        .map((item, index) => (
          <Pressable
            key={item.key}
            role="menuitem"
            testID={`menu-${item.key}`}
            onPress={() => {
              onClose();
              onChoose(item.key);
            }}
            style={({ pressed }) => [
              styles.item,
              index === 1 && styles.separated,
              pressed && styles.pressed,
            ]}
          >
            <Icon name={item.icon} color={colors.textMuted} />
            <AppText style={styles.flex}>{studentTexts.modules[item.key].title}</AppText>
          </Pressable>
        ))}
      <Pressable
        role="menuitem"
        testID="menu-sign-out"
        onPress={() => {
          onClose();
          onSignOut();
        }}
        style={({ pressed }) => [styles.item, styles.separated, pressed && styles.pressed]}
      >
        <Icon name="logout" color={colors.danger} />
        <AppText style={[styles.flex, styles.danger]}>{studentTexts.menu.signOut}</AppText>
      </Pressable>
    </Dropdown>
  );
}

/**
 * The announcements that drop from the bell at the left of the header (12-12-2026). The
 * notifications core is not built yet, so it says «لا توجد بيانات» (article 33).
 */
export function NotificationsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dropdown
      open={open}
      onClose={onClose}
      closeLabel={studentTexts.menu.notifications}
      side="end"
      role="region"
      label={studentTexts.menu.notifications}
      testID="student-notifications"
    >
      <View style={styles.panelHeader}>
        <AppText variant="label">{studentTexts.menu.notifications}</AppText>
      </View>
      <View style={styles.panelBody}>
        <EmptyRow />
      </View>
    </Dropdown>
  );
}

/** One icon button of the student's header: ☰ on the right, the bell on the left. */
function HeaderIconButton({
  icon,
  label,
  testID,
  onPress,
  framed = false,
}: {
  icon: IconName;
  label: string;
  testID: string;
  onPress: () => void;
  framed?: boolean;
}) {
  return (
    <Pressable
      role="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      hitSlop={space.sm}
      style={({ pressed }) => [
        styles.headerButton,
        framed && styles.headerButtonFramed,
        pressed && styles.pressed,
      ]}
    >
      <Icon name={icon} color={colors.onPrimary} />
    </Pressable>
  );
}

/** The ☰ button beside the institute's name in the student's header. */
export function MenuButton({ onPress }: { onPress: () => void }) {
  return (
    <HeaderIconButton
      icon="menu"
      label={studentTexts.menu.open}
      testID="student-menu-button"
      onPress={onPress}
    />
  );
}

/** The bell at the left of the student's header: announcements open in the bottom sheet. */
export function NotificationsButton({ onPress }: { onPress: () => void }) {
  return (
    <HeaderIconButton
      icon="bell"
      label={studentTexts.menu.notifications}
      testID="student-notifications-button"
      onPress={onPress}
      framed
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: opacity.pressed },
  panelHeader: {
    padding: space.md,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border,
  },
  panelBody: { paddingHorizontal: space.md, paddingTop: space.sm },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.md,
    backgroundColor: colors.warningSurface,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border,
  },
  avatar: {
    width: size.headerLogo,
    height: size.headerLogo,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: colors.onPrimary, fontFamily: fontFamily.bold },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
  },
  danger: { color: colors.danger },
  separated: { borderTopWidth: borderWidth.thin, borderTopColor: colors.border },
  headerButton: { padding: space.xs, borderRadius: radius.md },
  headerButtonFramed: {
    padding: space.sm,
    borderRadius: radius.full,
    borderWidth: borderWidth.thin,
    borderColor: colors.accent,
  },
});
