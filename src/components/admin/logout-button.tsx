import { logoutAdminAction } from "@/actions/auth";

export function LogoutButton() {
  return (
    <form action={logoutAdminAction}>
      <button
        type="submit"
        className="shrink-0 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-red-400/60 hover:bg-red-400/10 hover:text-red-100"
      >
        Выйти
      </button>
    </form>
  );
}
