"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";

import { createCompositionAction, updateCompositionAction } from "@/actions/compositions";
import { ElementsEditor, type EditableElement } from "@/components/admin/elements-editor";
import { SubmitButton } from "@/components/admin/submit-button";
import { initialActionState } from "@/lib/admin-validation";
import { slugify } from "@/lib/slug";

type CompositionFormProps = {
  collections: { id: string; name: string }[];
  composition?: {
    id: string;
    collectionId: string;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    elements: {
      id: string;
      name: string;
      label: string;
      sortOrder: number;
      mountPoints: {
        id: string;
        label: string;
        offsetFromProjectHeightMm: number;
        sortOrder: number;
      }[];
    }[];
  };
};

export function CompositionForm({ collections, composition }: CompositionFormProps) {
  const action = composition
    ? updateCompositionAction.bind(null, composition.id)
    : createCompositionAction;
  const [state, formAction] = useActionState(action, initialActionState);
  const [name, setName] = useState(composition?.name || "");
  const [slug, setSlug] = useState(composition?.slug || "");
  const slugEditedManually = useRef(false);
  const [elements, setElements] = useState<EditableElement[]>(
    composition?.elements.map((element) => ({
      key: element.id,
      name: element.name,
      label: element.label,
      sortOrder: String(element.sortOrder),
      mountPoints: element.mountPoints.map((mountPoint) => ({
        key: mountPoint.id,
        label: mountPoint.label,
        offsetFromProjectHeightMm: String(mountPoint.offsetFromProjectHeightMm),
        sortOrder: String(mountPoint.sortOrder),
      })),
    })) || [],
  );

  const serializedElements = elements.map(({ name, label, sortOrder, mountPoints }) => ({
    name,
    label,
    sortOrder,
    mountPoints: mountPoints.map(({ label: mountPointLabel, offsetFromProjectHeightMm, sortOrder: mountPointSortOrder }) => ({
      label: mountPointLabel,
      offsetFromProjectHeightMm,
      sortOrder: mountPointSortOrder,
    })),
  }));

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
      <input type="hidden" name="elements" value={JSON.stringify(serializedElements)} />

      {state.message ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
          {state.fieldErrors?.elements?.map((message) => (
            <span key={message} className="mt-1 block text-xs">
              {message}
            </span>
          ))}
        </div>
      ) : null}

      <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:grid-cols-2">
        <FormField label="Коллекция" name="collectionId" error={state.fieldErrors?.collectionId}>
          <select
            id="collectionId"
            name="collectionId"
            required
            defaultValue={composition?.collectionId || collections[0]?.id || ""}
            className="admin-input"
          >
            {collections.map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Название" name="name" error={state.fieldErrors?.name}>
          <input
            id="name"
            name="name"
            required
            maxLength={160}
            value={name}
            onChange={(event) => updateName(event.target.value)}
            className="admin-input"
          />
        </FormField>

        <FormField
          label="Slug"
          name="slug"
          hint="Генерируется из названия и уникален внутри коллекции"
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
        </FormField>

        <FormField
          label="URL изображения"
          name="imageUrl"
          hint="Необязательно"
          error={state.fieldErrors?.imageUrl}
        >
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            defaultValue={composition?.imageUrl || ""}
            className="admin-input"
          />
        </FormField>

        <div className="lg:col-span-2">
          <FormField label="Описание" name="description" error={state.fieldErrors?.description}>
            <textarea
              id="description"
              name="description"
              rows={5}
              maxLength={2000}
              defaultValue={composition?.description || ""}
              className="admin-input resize-y"
            />
          </FormField>
        </div>
      </div>

      <ElementsEditor elements={elements} onChange={setElements} />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link href="/admin/compositions" className="admin-secondary-button">
          Отмена
        </Link>
        <SubmitButton label={composition ? "Сохранить композицию" : "Создать композицию"} />
      </div>
    </form>
  );
}

type FormFieldProps = {
  label: string;
  name: string;
  hint?: string;
  error?: string[];
  children: React.ReactNode;
};

function FormField({ label, name, hint, error, children }: FormFieldProps) {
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
