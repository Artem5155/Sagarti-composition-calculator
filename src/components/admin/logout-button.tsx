import { logoutAdminAction } from "@/actions/auth";

export function LogoutButton() {
  return (
    <form action={logoutAdminAction}>
      <button
        type="submit"
        className="shrink-0 rounded-full px-3.5 py-2 text-xs font-medium text-neutral-600 transition hover:bg-white hover:text-red-700"
      >
        Выйти
      </button>
    </form>
  );
}
