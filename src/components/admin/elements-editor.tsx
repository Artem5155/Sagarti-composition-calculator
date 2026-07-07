"use client";

export type EditableMountPoint = {
  key: string;
  label: string;
  offsetFromProjectHeightMm: string;
  sortOrder: string;
};

export type EditableElement = {
  key: string;
  name: string;
  label: string;
  sortOrder: string;
  mountPoints: EditableMountPoint[];
};

type ElementsEditorProps = {
  elements: EditableElement[];
  onChange: (elements: EditableElement[]) => void;
};

export function ElementsEditor({ elements, onChange }: ElementsEditorProps) {
  function updateElement(key: string, field: keyof Omit<EditableElement, "key" | "mountPoints">, value: string) {
    onChange(elements.map((element) => (element.key === key ? { ...element, [field]: value } : element)));
  }

  function updateMountPoints(elementKey: string, mountPoints: EditableMountPoint[]) {
    onChange(
      elements.map((element) =>
        element.key === elementKey ? { ...element, mountPoints } : element,
      ),
    );
  }

  function addElement() {
    const nextIndex = elements.length + 1;
    onChange([
      ...elements,
      {
        key: crypto.randomUUID(),
        name: `Скат ${nextIndex}`,
        label: `element-${nextIndex}`,
        sortOrder: String(elements.length),
        mountPoints: [
          {
            key: crypto.randomUUID(),
            label: "L1",
            offsetFromProjectHeightMm: "0",
            sortOrder: "0",
          },
        ],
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
          <p className="mt-1 text-sm text-slate-500">
            У каждого элемента можно задать несколько точек крепления для расчёта подвесов.
          </p>
        </div>
        <button type="button" onClick={addElement} className="admin-secondary-button">
          + Добавить элемент
        </button>
      </div>

      {elements.length > 0 ? (
        <div className="mt-6 space-y-5">
          {elements.map((element, index) => (
            <article key={element.key} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-semibold text-slate-700">Элемент {index + 1}</span>
                <div className="flex flex-wrap gap-1">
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
                    Убрать элемент
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-[1fr_0.8fr_0.45fr]">
                <label className="text-sm font-medium text-slate-700">
                  Название элемента
                  <input
                    value={element.name}
                    onChange={(event) => updateElement(element.key, "name", event.target.value)}
                    maxLength={160}
                    required
                    className="admin-input mt-2"
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Label элемента
                  <input
                    value={element.label}
                    onChange={(event) => updateElement(element.key, "label", event.target.value)}
                    maxLength={80}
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

              <MountPointsEditor
                mountPoints={element.mountPoints}
                onChange={(mountPoints) => updateMountPoints(element.key, mountPoints)}
              />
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

type MountPointsEditorProps = {
  mountPoints: EditableMountPoint[];
  onChange: (mountPoints: EditableMountPoint[]) => void;
};

function MountPointsEditor({ mountPoints, onChange }: MountPointsEditorProps) {
  function updateMountPoint(key: string, field: keyof Omit<EditableMountPoint, "key">, value: string) {
    onChange(
      mountPoints.map((mountPoint) =>
        mountPoint.key === key ? { ...mountPoint, [field]: value } : mountPoint,
      ),
    );
  }

  function addMountPoint() {
    onChange([
      ...mountPoints,
      {
        key: crypto.randomUUID(),
        label: `L${mountPoints.length + 1}`,
        offsetFromProjectHeightMm: "0",
        sortOrder: String(mountPoints.length),
      },
    ]);
  }

  function removeMountPoint(key: string) {
    onChange(mountPoints.filter((mountPoint) => mountPoint.key !== key));
  }

  function moveMountPoint(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= mountPoints.length) return;

    const reordered = [...mountPoints];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    onChange(reordered.map((mountPoint, itemIndex) => ({ ...mountPoint, sortOrder: String(itemIndex) })));
  }

  return (
    <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Точки крепления</h3>
          <p className="mt-1 text-xs text-slate-500">Длина подвеса считается для каждой точки.</p>
        </div>
        <button type="button" onClick={addMountPoint} className="admin-secondary-button">
          + Добавить точку
        </button>
      </div>

      {mountPoints.length > 0 ? (
        <div className="mt-4 space-y-3">
          {mountPoints.map((mountPoint, index) => (
            <div key={mountPoint.key} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Точка {index + 1}
                </span>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => moveMountPoint(index, -1)}
                    disabled={index === 0}
                    aria-label="Переместить точку выше"
                    className="admin-icon-button"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMountPoint(index, 1)}
                    disabled={index === mountPoints.length - 1}
                    aria-label="Переместить точку ниже"
                    className="admin-icon-button"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMountPoint(mountPoint.key)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    Убрать
                  </button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-[0.8fr_1fr_0.45fr]">
                <label className="text-sm font-medium text-slate-700">
                  Обозначение
                  <input
                    value={mountPoint.label}
                    onChange={(event) => updateMountPoint(mountPoint.key, "label", event.target.value)}
                    maxLength={80}
                    required
                    className="admin-input mt-2"
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Смещение от проектной высоты, мм
                  <input
                    value={mountPoint.offsetFromProjectHeightMm}
                    onChange={(event) =>
                      updateMountPoint(mountPoint.key, "offsetFromProjectHeightMm", event.target.value)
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
                    value={mountPoint.sortOrder}
                    onChange={(event) => updateMountPoint(mountPoint.key, "sortOrder", event.target.value)}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    required
                    className="admin-input mt-2"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
          У элемента пока нет точек крепления.
        </div>
      )}
    </div>
  );
}
