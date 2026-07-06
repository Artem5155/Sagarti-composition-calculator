import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CollectionForm } from "@/components/admin/collection-form";

export default function NewCollectionPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12 lg:px-10">
      <AdminPageHeader
        eyebrow="Коллекции"
        title="Новая коллекция"
        description="После сохранения активная коллекция появится в публичном каталоге."
      />
      <CollectionForm />
    </main>
  );
}
