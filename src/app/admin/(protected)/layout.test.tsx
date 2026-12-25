import { describe, expect, it, vi } from "vitest";

const getAdminUserMock = vi.fn();
const isSupabaseConfiguredMock = vi.fn();
const redirectMock = vi.fn((path: string) => {
  throw new Error(`NEXT_REDIRECT:${path}`);
});

vi.mock("@/lib/admin/auth", () => ({
  getAdminUser: () => getAdminUserMock(),
}));
vi.mock("@/lib/supabase/admin", () => ({
  isSupabaseConfigured: () => isSupabaseConfiguredMock(),
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => redirectMock(path),
}));

describe("admin protected layout", () => {
  it("redirects to /admin/login when nobody is signed in", async () => {
    isSupabaseConfiguredMock.mockReturnValue(true);
    getAdminUserMock.mockResolvedValue(null);

    const { default: ProtectedAdminLayout } = await import("./layout");

    await expect(
      ProtectedAdminLayout({ children: <div>secret</div> })
    ).rejects.toThrow("NEXT_REDIRECT:/admin/login");
    expect(redirectMock).toHaveBeenCalledWith("/admin/login");
  });

  it("renders the admin area for a signed-in admin, without redirecting", async () => {
    isSupabaseConfiguredMock.mockReturnValue(true);
    getAdminUserMock.mockResolvedValue({
      id: "admin-1",
      display_name: "Chaim",
      role: "organizer",
    });

    const { default: ProtectedAdminLayout } = await import("./layout");

    const result = await ProtectedAdminLayout({ children: <div>secret</div> });
    expect(redirectMock).not.toHaveBeenCalled();
    expect(result).toBeTruthy();
  });

  it("shows a setup notice instead of a login wall when Supabase isn't configured yet", async () => {
    isSupabaseConfiguredMock.mockReturnValue(false);
    getAdminUserMock.mockResolvedValue(null);

    const { default: ProtectedAdminLayout } = await import("./layout");

    const result = await ProtectedAdminLayout({ children: <div>secret</div> });
    expect(redirectMock).not.toHaveBeenCalled();
    expect(getAdminUserMock).not.toHaveBeenCalled();
    expect(result).toBeTruthy();
  });
});
