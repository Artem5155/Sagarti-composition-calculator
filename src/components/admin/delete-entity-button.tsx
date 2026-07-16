"use client";

import { useFormStatus } from "react-dom";

type DeleteEntityButtonProps = {
  action: () => Promise<void>;
  entityName: string;
};

export function DeleteEntityButton({ action, entityName }: DeleteEntityButtonProps) {
  return (
    <form action={action}>
      <DeleteButton entityName={entityName} />
    </form>
  );
}

function DeleteButton({ entityName }: { entityName: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(`Удалить «${entityName}»? Это действие нельзя отменить.`)) {
          event.preventDefault();
        }
      }}
      className="inline-flex items-center justify-center rounded-full px-4 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Удаляем…" : "Удалить"}
    </button>
  );
}
