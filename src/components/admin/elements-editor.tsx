"use client";

export type EditableElement = {
  key: string;
  label: string;
  offsetFromProjectHeightMm: string;
  sortOrder: string;
};

type ElementsEditorProps = {
  elements: EditableElement[];
  onChange: (elements: EditableElement[]) => void;
};

export function ElementsEditor({ elements, onChange }: ElementsEditorProps) {
  function updateElement(key: string, field: keyof Omit<EditableElement, "key">, value: string) {
    onChange(elements.map((element) => (element.key === key ? { ...element, [field]: value } : element)));
  }

  function addElement() {
    onChange([
      ...elements,
      {
        key: crypto.randomUUID(),
        label: `L${elements.length + 1}`,
        offsetFromProjectHeightMm: "0",
        sortOrder: String(elements.length),
      },
    ]);
  }

  function removeElement(key: string) {
    onChange(elements.filter((element) => element.key !== key));
  }

  function moveElement(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= elements.length) return;

    const reordered = [...elements];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    onChange(reordered.map((element, itemIndex) => ({ ...element, sortOrder: String(itemIndex) })));
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-950">Элементы композиции</h2>
          <p className="mt-1 text-sm text-slate-500">Порядок определяет отображение и расчёт подвесов.</p>
        </div>
        <button type="button" onClick={addElement} className="admin-secondary-button">
          + Добавить элемент
        </button>
      </div>

      {elements.length > 0 ? (
        <div className="mt-6 space-y-4">
          {elements.map((element, index) => (
            <article key={element.key} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-700">Элемент {index + 1}</span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => moveElement(index, -1)}
                    disabled={index === 0}
                    aria-label="Переместить выше"
                    className="admin-icon-button"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveElement(index, 1)}
                    disabled={index === elements.length - 1}
                    aria-label="Переместить ниже"
                    className="admin-icon-button"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeElement(element.key)}
                    className="ml-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    Убрать
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-[1fr_1fr_0.55fr]">
                <label className="text-sm font-medium text-slate-700">
                  Label
                  <input
                    value={element.label}
                    onChange={(event) => updateElement(element.key, "label", event.target.value)}
                    maxLength={80}
                    required
                    className="admin-input mt-2"
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Offset от проектной высоты, мм
                  <input
                    value={element.offsetFromProjectHeightMm}
                    onChange={(event) =>
                      updateElement(element.key, "offsetFromProjectHeightMm", event.target.value)
                    }
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    required
                    className="admin-input mt-2"
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Порядок
                  <input
                    value={element.sortOrder}
                    onChange={(event) => updateElement(element.key, "sortOrder", event.target.value)}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    required
                    className="admin-input mt-2"
                  />
                </label>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500">
          Элементов пока нет. Композицию можно сохранить пустой или добавить первый элемент.
        </div>
      )}
    </section>
  );
}
