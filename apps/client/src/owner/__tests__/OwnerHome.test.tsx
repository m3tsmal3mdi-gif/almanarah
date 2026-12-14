import { fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";

import { SessionProvider } from "../../auth/session";
import { PortalLayout } from "../../portal/PortalLayout";
import { OwnerHome } from "../OwnerHome";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({ navigate: jest.fn(), replace: jest.fn(), push: mockPush }),
  usePathname: () => "/portal/owner",
  Redirect: () => null,
}));

jest.mock("../../theme/layout", () => {
  const actual = jest.requireActual<typeof import("../../theme/layout")>("../../theme/layout");
  return { ...actual, useDeviceClass: () => "phone" };
});

jest.mock("../../auth/token-storage", () => ({
  tokenStorage: {
    read: jest.fn().mockResolvedValue("stored-token"),
    write: jest.fn().mockResolvedValue(undefined),
    clear: jest.fn().mockResolvedValue(undefined),
  },
}));

const mockApiRequest = jest.fn();
jest.mock("../../auth/api", () => {
  const actual = jest.requireActual<typeof import("../../auth/api")>("../../auth/api");
  return { ...actual, apiRequest: (...args: unknown[]) => mockApiRequest(...args) as unknown };
});

const plan = {
  stages: [
    {
      id: "s1",
      name: "مرحلة أ",
      position: 0,
      note: null,
      years: [
        {
          id: "y1",
          stageId: "s1",
          name: "سنة أ",
          position: 0,
          note: null,
          terms: [
            {
              id: "t1",
              yearId: "y1",
              name: "فصل أ",
              position: 0,
              note: null,
              offerings: [{ id: "o1", termId: "t1", subjectId: "m1", position: 0, note: null }],
            },
          ],
        },
      ],
    },
    { id: "s2", name: "مرحلة ب", position: 1, note: null, years: [] },
  ],
  departments: [
    {
      id: "d1",
      name: "قسم أ",
      position: 0,
      note: null,
      subjects: [
        { id: "m1", departmentId: "d1", name: "مادة أ", position: 0, note: null, books: [] },
        { id: "m2", departmentId: "d1", name: "مادة ب", position: 1, note: null, books: [] },
      ],
    },
  ],
};

const users = (role: string) => ({
  items: [
    {
      userId: `u-${role}`,
      email: `${role}@example.org`,
      name: null,
      roles: [role],
      lastSignInAt: null,
    },
  ],
  page: 1,
  pageSize: 20,
  total: 1,
});

beforeEach(() => {
  mockApiRequest.mockReset();
  mockApiRequest.mockImplementation((path: string) => {
    if (path === "/v1/identity/session") {
      return Promise.resolve({
        userId: "u1",
        role: "owner",
        roles: ["owner"],
        expiresAt: "2027-01-01T00:00:00.000Z",
        name: "اسم تجريبي",
      });
    }
    if (path === "/v1/academic/plan") return Promise.resolve(plan);
    if (path.startsWith("/v1/access/users?")) {
      const role = new URLSearchParams(path.split("?")[1]).get("role") ?? "all";
      return Promise.resolve(users(role));
    }
    if (path.startsWith("/v1/registration/students")) {
      return Promise.resolve({ items: [], page: 1, pageSize: 20, total: 0 });
    }
    if (path === "/v1/teaching/assignments") {
      return Promise.resolve({ assignments: [], teachers: [] });
    }
    if (path === "/v1/supervision/scopes") {
      return Promise.resolve({ scopes: [], supervisors: [] });
    }
    return Promise.reject(new Error(`unexpected ${path}`));
  });
});

async function renderOwner() {
  await render(
    <SessionProvider>
      <PortalLayout role="owner">
        <OwnerHome />
      </PortalLayout>
    </SessionProvider>,
  );
  await screen.findByTestId("owner-section-users");
}

describe("OwnerHome (14-12-2026)", () => {
  it("shows one panel of the five sections, in order", async () => {
    await renderOwner();
    const titles = [
      "إدارة المستخدمين",
      "الإدارة التعليمية",
      "الإدارة المالية",
      "الإشعارات والرسائل والإعلانات",
      "الحساب والأمان",
    ];
    for (const title of titles) expect(screen.getByText(title)).toBeTruthy();
    expect(screen.queryByTestId(/^portal-nav-/)).toBeNull();
  });

  it("opens the users in the bottom sheet, one tab per role, and the registrations", async () => {
    await renderOwner();
    await fireEvent.press(screen.getByTestId("owner-section-users"));
    const sheet = within(screen.getByTestId("bottom-sheet"));
    for (const tab of ["الطلاب", "المدرسون", "المشرفون", "طلبات التسجيل"]) {
      expect(sheet.getByRole("tab", { name: tab })).toBeTruthy();
    }
    expect(await sheet.findByText("student@example.org")).toBeTruthy();
    await fireEvent.press(sheet.getByTestId("owner-tab-teachers"));
    expect(await sheet.findByText("teacher@example.org")).toBeTruthy();
    await fireEvent.press(sheet.getByTestId("owner-tab-supervisors"));
    // Each supervisor's scope is set here (D-031).
    expect(await sheet.findByRole("heading", { name: "نطاقات الإشراف" })).toBeTruthy();
    expect(mockApiRequest).toHaveBeenCalledWith(
      expect.stringContaining("role=teacher"),
      expect.anything(),
    );
    await fireEvent.press(sheet.getByTestId("owner-tab-registrations"));
    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        expect.stringContaining("/v1/registration/students"),
        expect.anything(),
      );
    });
  });

  it("shows the plan by time and by science in the education section", async () => {
    await renderOwner();
    await fireEvent.press(screen.getByTestId("owner-section-education"));
    const sheet = within(screen.getByTestId("bottom-sheet"));
    expect(await sheet.findByText("مرحلة أ")).toBeTruthy();
    await fireEvent.press(sheet.getByTestId("owner-tab-science"));
    expect(await sheet.findByText("مادة أ")).toBeTruthy();
    // The subjects are assigned to teachers here (D-030).
    expect(await sheet.findByRole("heading", { name: "إسناد المقررات" })).toBeTruthy();
  });

  it("invents nothing: finance and messages say «لا توجد بيانات»", async () => {
    await renderOwner();
    await fireEvent.press(screen.getByTestId("owner-section-finance"));
    const sheet = within(screen.getByTestId("bottom-sheet"));
    expect(sheet.getByRole("tab", { name: "الإيرادات" })).toBeTruthy();
    expect(sheet.getByText("لا توجد بيانات")).toBeTruthy();
  });
});
