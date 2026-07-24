"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { createCollectionAction, updateCollectionAction } from "@/actions/collections";
import { SubmitButton } from "@/components/admin/submit-button";
import { ImageCropField } from "@/components/admin/image-crop-field";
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
  const [slug, setSlug] = useState(collection?.slug || slugify(collection?.name || ""));
  const [imagePreviewUrl, setImagePreviewUrl] = useState(collection?.imageUrl || null);

  function updateName(nextName: string) {
    setName(nextName);
    setSlug(slugify(nextName));
  }

  return (
    <form action={formAction} className="mt-8 space-y-6">
      {state.message ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </div>
      ) : null}

      <div className="admin-surface grid gap-6 p-5 sm:p-8 lg:grid-cols-2">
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

        <input type="hidden" name="slug" value={slug} />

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
          <AdminField label="Изображение" name="image" hint="JPG, PNG, WebP или AVIF, до 10 МБ.">
            <input type="hidden" name="imageUrl" value={collection?.imageUrl || ""} />
            {imagePreviewUrl ? (
              <div className="mb-3 overflow-hidden rounded-2xl border border-black/10 bg-[#e9e5dc]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreviewUrl} alt="Предпросмотр обложки коллекции" className="max-h-72 w-full object-contain" />
              </div>
            ) : null}
            <ImageCropField id="image" name="image" aspectRatio={0.84} onPreviewChange={setImagePreviewUrl} accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full cursor-pointer rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-neutral-700 file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-neutral-800" />
            {collection?.imageUrl ? <p className="mt-2 text-xs text-neutral-500">Новое изображение заменит текущее.</p> : null}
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
      <label htmlFor={name} className="admin-label">
        {label}
      </label>
      {hint ? <p className="mt-1 text-xs text-neutral-500">{hint}</p> : null}
      <div className="mt-2">{children}</div>
      {error?.map((message) => (
        <p key={message} className="mt-2 text-xs text-red-700">
          {message}
        </p>
      ))}
    </div>
  );
}
