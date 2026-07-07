"use client";

import { useActionState } from "react";

import { loginAdminAction } from "@/actions/auth";
import { initialAuthActionState } from "@/lib/auth-validation";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAdminAction, initialAuthActionState);

  return (
    <form action={action} className="mt-7 space-y-5">
      {state.message ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </p>
      ) : null}

      <AuthField label="Email" name="email" error={state.fieldErrors?.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
          className="admin-input"
        />
      </AuthField>

      <AuthField label="Пароль" name="password" error={state.fieldErrors?.password}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="admin-input"
        />
      </AuthField>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Входим…" : "Войти"}
      </button>
    </form>
  );
}

type AuthFieldProps = {
  label: string;
  name: string;
  error?: string[];
  children: React.ReactNode;
};

function AuthField({ label, name, error, children }: AuthFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-slate-800">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {error?.map((message) => (
        <p key={message} className="mt-2 text-xs text-red-700">
          {message}
        </p>
      ))}
    </div>
  );
}
