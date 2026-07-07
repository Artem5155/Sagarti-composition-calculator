"use client";

import { useActionState } from "react";

import { registerAdminAction } from "@/actions/auth";
import { initialAuthActionState } from "@/lib/auth-validation";

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAdminAction, initialAuthActionState);

  return (
    <form action={action} className="mt-7 space-y-5">
      {state.message ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </p>
      ) : null}

      <RegisterField label="Email администратора" name="email" error={state.fieldErrors?.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
          className="admin-input"
        />
      </RegisterField>

      <RegisterField
        label="Пароль"
        name="password"
        hint="Не менее 12 символов"
        error={state.fieldErrors?.password}
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          required
          className="admin-input"
        />
      </RegisterField>

      <RegisterField
        label="Повторите пароль"
        name="confirmPassword"
        error={state.fieldErrors?.confirmPassword}
      >
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
          required
          className="admin-input"
        />
      </RegisterField>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Создаём…" : "Создать администратора"}
      </button>
    </form>
  );
}

type RegisterFieldProps = {
  label: string;
  name: string;
  hint?: string;
  error?: string[];
  children: React.ReactNode;
};

function RegisterField({ label, name, hint, error, children }: RegisterFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-slate-800">
        {label}
      </label>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
      <div className="mt-2">{children}</div>
      {error?.map((message) => (
        <p key={message} className="mt-2 text-xs text-red-700">
          {message}
        </p>
      ))}
    </div>
  );
}
