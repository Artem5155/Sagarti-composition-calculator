"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";

import { createCollectionAction, updateCollectionAction } from "@/actions/collections";
import { SubmitButton } from "@/components/admin/submit-button";
import { initialActionState } from "@/lib/admin-validation";
import { slugify } from "@/lib/slug";

type CollectionFormProps = {
  collection?: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
  };
};

export function CollectionForm({ collection }: CollectionFormProps) {
  const action = collection
    ? updateCollectionAction.bind(null, collection.id)
    : createCollectionAction;
  const [state, formAction] = useActionState(action, initialActionState);
  const [name, setName] = useState(collection?.name || "");
  const [slug, setSlug] = useState(collection?.slug || "");
  const slugEditedManually = useRef(false);

  function updateName(nextName: string) {
    setName(nextName);
    if (!slugEditedManually.current) setSlug(slugify(nextName));
  }

  function regenerateSlug() {
    setSlug(slugify(name));
    slugEditedManually.current = false;
  }

  return (
    <form action={formAction} className="mt-8 space-y-6">
      {state.message ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:grid-cols-2">
        <AdminField label="Название" name="name" error={state.fieldErrors?.name}>
          <input
            id="name"
            name="name"
            required
            maxLength={160}
            value={name}
            onChange={(event) => updateName(event.target.value)}
            className="admin-input"
          />
        </AdminField>

        <AdminField
          label="Slug"
          name="slug"
          hint="Генерируется из названия, но его можно изменить вручную"
          error={state.fieldErrors?.slug}
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="slug"
              name="slug"
              required
              maxLength={120}
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              value={slug}
              onChange={(event) => {
                slugEditedManually.current = true;
                setSlug(event.target.value);
              }}
              className="admin-input min-w-0 flex-1"
            />
            <button type="button" onClick={regenerateSlug} className="admin-secondary-button shrink-0">
              Сгенерировать
            </button>
          </div>
        </AdminField>

        <div className="lg:col-span-2">
          <AdminField label="Описание" name="description" error={state.fieldErrors?.description}>
            <textarea
              id="description"
              name="description"
              rows={5}
              maxLength={2000}
              defaultValue={collection?.description || ""}
              className="admin-input resize-y"
            />
          </AdminField>
        </div>

        <div className="lg:col-span-2">
          <AdminField
            label="URL изображения"
            name="imageUrl"
            hint="Необязательно. Полный адрес с http:// или https://"
            error={state.fieldErrors?.imageUrl}
          >
            <input
              id="imageUrl"
              name="imageUrl"
              type="url"
              defaultValue={collection?.imageUrl || ""}
              className="admin-input"
            />
          </AdminField>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link href="/admin/collections" className="admin-secondary-button">
          Отмена
        </Link>
        <SubmitButton label={collection ? "Сохранить коллекцию" : "Создать коллекцию"} />
      </div>
    </form>
  );
}

type AdminFieldProps = {
  label: string;
  name: string;
  hint?: string;
  error?: string[];
  children: React.ReactNode;
};

function AdminField({ label, name, hint, error, children }: AdminFieldProps) {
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
