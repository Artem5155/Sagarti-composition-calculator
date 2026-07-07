"use client";

import { FormEvent, useMemo, useState } from "react";

import {
  calculateSuspensionLengths,
  getMinimumProjectHeight,
  getMountPointCount,
  type SuspensionElement,
  type SuspensionElementResult,
} from "@/lib/calculation";

type SuspensionCalculatorProps = {
  compositionId: string;
  elements: SuspensionElement[];
};

export function SuspensionCalculator({ compositionId, elements }: SuspensionCalculatorProps) {
  const minimumHeight = useMemo(() => getMinimumProjectHeight(elements), [elements]);
  const mountPointCount = useMemo(() => getMountPointCount(elements), [elements]);
  const [height, setHeight] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SuspensionElementResult[] | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfIsLoading, setPdfIsLoading] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedHeight = height.trim();

    if (!/^\d+$/.test(normalizedHeight)) {
      setError("Введите проектную высоту целым числом в миллиметрах.");
      setResults(null);
      return;
    }

    const projectHeightMm = Number(normalizedHeight);

    if (!Number.isSafeInteger(projectHeightMm) || projectHeightMm <= 0) {
      setError("Проектная высота должна быть целым положительным числом.");
      setResults(null);
      return;
    }

    if (projectHeightMm < minimumHeight) {
      setError(
        `Для этой композиции проектная высота должна быть не меньше ${minimumHeight.toLocaleString("ru-RU")} мм.`,
      );
      setResults(null);
      return;
    }

    setError(null);
    setPdfError(null);
    setResults(calculateSuspensionLengths(projectHeightMm, elements));
  }

  async function downloadPdf() {
    setPdfIsLoading(true);
    setPdfError(null);

    try {
      const response = await fetch("/api/pdf/suspension-calculation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compositionId,
          projectHeightMm: Number(height),
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "Не удалось сформировать PDF.");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") || "";
      const filename =
        disposition.match(/filename="?([^";]+)"?/i)?.[1] || "sagarti-raschet-podvesov.pdf";
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);
    } catch (downloadError) {
      setPdfError(downloadError instanceof Error ? downloadError.message : "Не удалось скачать PDF.");
    } finally {
      setPdfIsLoading(false);
    }
  }

  if (mountPointCount === 0) {
    return (
      <div className="empty-panel">
        <p className="text-lg font-semibold text-slate-900">Расчёт пока недоступен</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Сначала необходимо добавить элементы композиции и точки крепления.
        </p>
      </div>
    );
  }

  return (
    <div className="surface-card">
      <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
        <div className="min-w-0 border-b border-emerald-950/10 bg-emerald-950 p-5 text-white sm:p-8 lg:border-b-0 lg:border-r">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-200">
            Калькулятор
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Введите проектную высоту
          </h2>
          <p className="mt-3 text-sm leading-6 text-emerald-50/75">
            Расстояние от потолка до самой нижней точки всей композиции. Все значения указываются
            в миллиметрах.
          </p>

          <form onSubmit={handleSubmit} className="mt-7" noValidate>
            <label htmlFor="project-height" className="text-sm font-medium text-emerald-50">
              Проектная высота, мм
            </label>
            <div className="mt-2 flex min-w-0 flex-col gap-2 rounded-2xl bg-white p-1.5 shadow-inner sm:flex-row sm:gap-0">
              <input
                id="project-height"
                name="projectHeightMm"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={height}
                onChange={(event) => {
                  setHeight(event.target.value);
                  if (error) setError(null);
                  if (pdfError) setPdfError(null);
                  if (results) setResults(null);
                }}
                placeholder="Например, 2500"
                aria-describedby="height-hint height-error"
                aria-invalid={Boolean(error)}
                className="w-full min-w-0 rounded-xl px-4 py-3 text-base font-medium text-slate-950 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-600 sm:flex-1"
              />
              <button
                type="submit"
                className="w-full shrink-0 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-emerald-950 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto sm:px-6"
              >
                Рассчитать
              </button>
            </div>
            <p id="height-hint" className="mt-3 text-xs leading-5 text-emerald-100/65">
              Минимум для этой композиции: {minimumHeight.toLocaleString("ru-RU")} мм
            </p>
            {error ? (
              <p
                id="height-error"
                role="alert"
                className="mt-4 rounded-xl border border-red-200/20 bg-red-300/10 px-4 py-3 text-sm leading-5 text-red-100"
              >
                {error}
              </p>
            ) : null}
          </form>
        </div>

        <div className="min-w-0 p-4 sm:p-8">
          <div className="mb-5 flex flex-col items-start justify-between gap-3 min-[390px]:flex-row min-[390px]:items-center">
            <div>
              <p className="eyebrow">Результат</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                Длины подвесов
              </h3>
            </div>
            {results ? (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                Проектная высота: {Number(height).toLocaleString("ru-RU")} мм
              </span>
            ) : null}
          </div>

          {results ? (
            <>
              <div className="space-y-5">
                {results.map((element) => (
                  <section key={element.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
                      <h4 className="font-semibold text-slate-950">{element.name}</h4>
                      <p className="mt-1 text-xs text-slate-500">Label элемента: {element.label}</p>
                    </div>

                    <div className="grid gap-3 p-4 sm:hidden">
                      {element.mountPoints.map((mountPoint) => (
                        <article key={mountPoint.id} className="rounded-xl border border-slate-200 p-4">
                          <div className="flex min-w-0 items-center justify-between gap-3">
                            <span className="truncate font-semibold text-slate-950">{mountPoint.label}</span>
                            <span className="shrink-0 text-xs text-slate-500">
                              offset {mountPoint.offsetFromProjectHeightMm.toLocaleString("ru-RU")} мм
                            </span>
                          </div>
                          <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
                            <span className="text-xs uppercase tracking-wider text-slate-500">Длина</span>
                            <span className="text-2xl font-bold text-emerald-800">
                              {mountPoint.lengthMm.toLocaleString("ru-RU")} мм
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>

                    <div className="hidden sm:block">
                      <table className="w-full border-collapse text-left">
                        <thead className="bg-white text-xs uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-5 py-4 font-semibold">Точка</th>
                            <th className="px-5 py-4 font-semibold">Смещение, мм</th>
                            <th className="px-5 py-4 text-right font-semibold">Длина, мм</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {element.mountPoints.map((mountPoint) => (
                            <tr key={mountPoint.id} className="text-sm text-slate-700">
                              <td className="px-5 py-4 font-semibold text-slate-950">{mountPoint.label}</td>
                              <td className="px-5 py-4">
                                {mountPoint.offsetFromProjectHeightMm.toLocaleString("ru-RU")}
                              </td>
                              <td className="px-5 py-4 text-right text-lg font-bold text-emerald-800">
                                {mountPoint.lengthMm.toLocaleString("ru-RU")}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ))}
              </div>

              <div className="mt-5 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={downloadPdf}
                  disabled={pdfIsLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
                >
                  <span aria-hidden="true">↓</span>
                  {pdfIsLoading ? "Формируем PDF…" : "Скачать PDF"}
                </button>
                {pdfError ? (
                  <p role="alert" className="mt-3 text-sm leading-5 text-red-700">
                    {pdfError}
                  </p>
                ) : null}
              </div>
            </>
          ) : (
            <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-emerald-900/20 bg-emerald-50/45 px-6 text-center">
              <div>
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-100 text-xl text-emerald-800">
                  ↓
                </span>
                <p className="mt-4 font-semibold text-slate-800">Результаты появятся здесь</p>
                <p className="mt-2 text-sm text-slate-500">
                  Введите проектную высоту и нажмите «Рассчитать».
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
