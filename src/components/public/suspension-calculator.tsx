"use client";

import { FormEvent, useMemo, useRef, useState } from "react";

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

type ReportFormat = "a4" | "mobile";

export function SuspensionCalculator({ compositionId, elements }: SuspensionCalculatorProps) {
  const minimumHeight = useMemo(() => getMinimumProjectHeight(elements), [elements]);
  const mountPointCount = useMemo(() => getMountPointCount(elements), [elements]);
  const [height, setHeight] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SuspensionElementResult[] | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfIsLoading, setPdfIsLoading] = useState(false);
  const [reportFormat, setReportFormat] = useState<ReportFormat>("a4");
  const resultsRef = useRef<HTMLDivElement>(null);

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
    requestAnimationFrame(() => {
      if (window.matchMedia("(max-width: 639px)").matches) {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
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
          reportFormat,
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
        <p className="text-lg font-semibold text-black">Расчёт пока недоступен</p>
        <p className="mt-2 text-sm leading-6 text-neutral-600">
          Сначала необходимо добавить элементы композиции и точки крепления.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-neutral-200 bg-[#fbfaf7]">
      <div className="grid lg:grid-cols-[0.72fr_1.28fr]">
        <div className="min-w-0 border-b border-neutral-200 p-6 sm:p-10 lg:border-b-0 lg:border-r">
          <p className="eyebrow">Калькулятор</p>
          <h2 className="serif-display mt-4 text-5xl text-black sm:text-7xl">
            Проектная высота
          </h2>
          <p className="mt-6 max-w-md text-sm leading-7 text-neutral-600">
            Расстояние от потолка до самой нижней точки всей композиции. Все значения указываются в миллиметрах.
          </p>

          <form onSubmit={handleSubmit} className="mt-8" noValidate>
            <label htmlFor="project-height" className="text-sm font-medium text-black">
              Проектная высота, мм
            </label>
            <div className="mt-3 rounded-[1.5rem] border border-neutral-200 bg-white p-2">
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
                className="block w-full rounded-[1.1rem] px-4 py-4 text-lg text-black outline-none placeholder:text-neutral-400 focus:bg-neutral-50"
              />
              <button type="submit" className="primary-pill mt-2 w-full">
                Рассчитать
              </button>
            </div>
            <p id="height-hint" className="mt-4 text-xs leading-5 text-neutral-500">
              Минимум для этой композиции: {minimumHeight.toLocaleString("ru-RU")} мм
            </p>
            {error ? (
              <p
                id="height-error"
                role="alert"
                className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
              >
                {error}
              </p>
            ) : null}
          </form>
        </div>

        <div ref={resultsRef} className="min-w-0 bg-white p-4 sm:p-10">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="eyebrow">Результат</p>
              <h3 className="serif-display mt-3 text-5xl text-black sm:text-7xl">
                Длины подвесов
              </h3>
            </div>
            {results ? (
              <span className="w-fit rounded-full bg-neutral-100 px-4 py-2 text-xs font-medium text-black">
                Проектная высота: {Number(height).toLocaleString("ru-RU")} мм
              </span>
            ) : null}
          </div>

          {results ? (
            <>
              <div className="space-y-5 sm:space-y-8">
                {results.map((element) => (
                  <section key={element.id} className="pt-4 sm:pt-6">
                    <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h4 className="text-xl font-semibold text-black">{element.name}</h4>
                        <p className="mt-1 text-xs text-neutral-500">Label элемента: {element.label}</p>
                      </div>
                      <span className="text-xs text-neutral-500">
                        {element.mountPoints.length} точек крепления
                      </span>
                    </div>

                    <div className="grid gap-3 sm:hidden">
                      {element.mountPoints.map((mountPoint) => (
                        <article key={mountPoint.id} className="rounded-[1.4rem] border border-neutral-200 p-3">
                          <div className="flex min-w-0 items-center justify-between gap-3">
                            <span className="truncate font-medium text-black">{mountPoint.label}</span>
                            <span className="shrink-0 text-xs text-neutral-500">
                              смещение {mountPoint.offsetFromProjectHeightMm.toLocaleString("ru-RU")} мм
                            </span>
                          </div>
                          <div className="mt-3 flex items-end justify-between gap-3 pt-3">
                            <span className="text-xs uppercase tracking-[0.18em] text-neutral-500">Длина</span>
                            <span className="text-2xl font-medium tracking-tight text-black">
                              {mountPoint.lengthMm.toLocaleString("ru-RU")} мм
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>

                    <div className="hidden overflow-hidden rounded-[1.4rem] border border-neutral-200 sm:block">
                      <table className="w-full border-collapse text-left">
                        <thead className="bg-neutral-50 text-xs uppercase tracking-[0.18em] text-neutral-500">
                          <tr>
                            <th className="px-6 py-4 font-medium">Точка</th>
                            <th className="px-6 py-4 font-medium">Смещение, мм</th>
                            <th className="px-6 py-4 text-right font-medium">Длина, мм</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200 bg-white">
                          {element.mountPoints.map((mountPoint) => (
                            <tr key={mountPoint.id} className="text-sm text-neutral-700">
                              <td className="px-6 py-5 font-medium text-black">{mountPoint.label}</td>
                              <td className="px-6 py-5">
                                {mountPoint.offsetFromProjectHeightMm.toLocaleString("ru-RU")}
                              </td>
                              <td className="px-6 py-5 text-right text-xl font-medium text-black">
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

              <div className="mt-8 pt-6">
                <p className="eyebrow">Скачать отчёт</p>
                <fieldset className="mt-4 grid gap-2 sm:grid-cols-2" aria-label="Формат PDF-отчёта">
                  <ReportFormatOption
                    checked={reportFormat === "a4"}
                    description="Таблица для печати на листе"
                    label="A4 для печати"
                    onChange={() => setReportFormat("a4")}
                    value="a4"
                  />
                  <ReportFormatOption
                    checked={reportFormat === "mobile"}
                    description="Удобный вертикальный отчёт"
                    label="Для телефона"
                    onChange={() => setReportFormat("mobile")}
                    value="mobile"
                  />
                </fieldset>
                <button
                  type="button"
                  onClick={downloadPdf}
                  disabled={pdfIsLoading}
                  className="primary-pill mt-4 w-full disabled:cursor-wait disabled:opacity-60 sm:w-auto"
                >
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
            <div className="grid min-h-80 place-items-center rounded-[1.7rem] border border-dashed border-neutral-300 bg-[#fbfaf7] px-6 text-center">
              <div>
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-white text-xl text-black ring-1 ring-neutral-200">
                  ↓
                </span>
                <p className="mt-5 font-medium text-black">Результаты появятся здесь</p>
                <p className="mt-2 text-sm text-neutral-500">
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

type ReportFormatOptionProps = {
  checked: boolean;
  description: string;
  label: string;
  onChange: () => void;
  value: ReportFormat;
};

function ReportFormatOption({ checked, description, label, onChange, value }: ReportFormatOptionProps) {
  return (
    <label
      className={`flex min-h-[4.5rem] cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition-colors ${
        checked
          ? "border-black bg-[#f5f3ee] text-black"
          : "border-neutral-200 bg-white text-black hover:border-neutral-300 hover:bg-neutral-50"
      }`}
    >
      <input checked={checked} className="sr-only" name="report-format" onChange={onChange} type="radio" value={value} />
      <span
        aria-hidden="true"
        className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border transition-colors ${
          checked ? "border-black" : "border-neutral-300"
        }`}
      >
        {checked ? <span className="size-2 rounded-full bg-black" /> : null}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-black">{label}</span>
        <span className="mt-1 block text-xs leading-5 text-neutral-500">{description}</span>
      </span>
    </label>
  );
}
