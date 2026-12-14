import { usePortal } from "../../../portal/PortalLayout";
import { OwnerHome } from "../../../owner/OwnerHome";
import { RoleHome } from "../../../roles/RoleHome";
import { StudentHome } from "../../../student/StudentHome";

/**
 * /portal/<role>: the interface's home page, after the supervisor's design files: the student's
 * (P03-01), the owner's panel (14-12-2026), and the teacher's and supervisor's (P04-01).
 */
export default function PortalHome() {
  const { role } = usePortal();
  if (role === "student") return <StudentHome />;
  // The owner's single panel of five sections (14-12-2026).
  if (role === "owner") return <OwnerHome />;
  return <RoleHome role={role} />;
}
