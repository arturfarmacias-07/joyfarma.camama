import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, XCircle } from "lucide-react";
import { IMPORT_COLUMNS, TEMPLATE_CSV, validateImport, type ImportResult } from "@/lib/csv-import";
import { PageIntro } from "@/components/store/PageIntro";
import { ProductGrid } from "@/components/store/ProductCard";

export const Route = createFileRoute("/importar-catalogo")({
  head: () => ({
    meta: [
      { title: "Importar catálogo (uso interno) | Joyfarma" },
      { name: "description", content: "Ferramenta interna para validar a folha de cálculo do catálogo Joyfarma." },
      { property: "og:title", content: "Importar catálogo | Joyfarma" },
      { property: "og:description", content: "Ferramenta interna da Joyfarma." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ImportPage,
});

function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function ImportPage() {
  const [result, setResult] = useState<ImportResult | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  async function onFile(file: File | undefined) {
    setError("");
    if (!file) return;
    if (!/\.(csv|txt)$/i.test(file.name)) {
      setError("Use um ficheiro CSV. No Excel: Ficheiro › Guardar como › CSV (separado por vírgulas ou ponto e vírgula).");
      return;
    }
    setFileName(file.name);
    setResult(validateImport(await file.text()));
  }

  const errors = result?.issues.filter((i) => i.level === "erro") ?? [];
  const warnings = result?.issues.filter((i) => i.level === "aviso") ?? [];
  const publishable = result?.products.filter((p) => p.published) ?? [];

  return (
    <>
      <PageIntro
        crumbs={[{ label: "Importar catálogo" }]}
        title="Importar catálogo"
        description="Ferramenta interna. Valide a folha de cálculo antes de publicar os produtos na loja. Nada é publicado automaticamente."
      />
      <div className="container-page mt-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border bg-card p-5">
            <h2 className="font-sans text-base font-semibold">1. Descarregue o modelo</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Colunas: {IMPORT_COLUMNS.join(", ")}. Obrigatórias: <strong>nome</strong> e <strong>categoria</strong>.
              Preço e disponibilidade podem ficar vazios até estarem confirmados.
            </p>
            <button
              type="button"
              onClick={() => download("modelo-catalogo-joyfarma.csv", "\uFEFF" + TEMPLATE_CSV, "text/csv;charset=utf-8")}
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-semibold hover:bg-accent"
            >
              <Download className="h-4 w-4" aria-hidden />
              Modelo CSV
            </button>
          </div>
          <div className="rounded-2xl border bg-card p-5">
            <h2 className="font-sans text-base font-semibold">2. Carregue o ficheiro preenchido</h2>
            <p className="mt-1 text-sm text-muted-foreground">Verificamos campos em falta, categorias, preços e duplicados.</p>
            <label className="mt-4 flex h-11 w-fit cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-deep">
              <FileSpreadsheet className="h-4 w-4" aria-hidden />
              Escolher ficheiro CSV
              <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
            {fileName && <p className="mt-2 text-xs text-muted-foreground">{fileName}</p>}
            {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
          </div>
        </div>

        {result && (
          <section className="space-y-5" aria-live="polite">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { label: "Linhas lidas", value: result.totalRows },
                { label: "Válidos", value: result.products.length, tone: "text-action" },
                { label: "Rejeitados", value: result.skipped, tone: result.skipped ? "text-destructive" : "" },
                { label: "Para publicar", value: publishable.length, tone: "text-primary" },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border bg-card p-4">
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className={`font-display text-2xl font-bold ${s.tone ?? ""}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {(errors.length > 0 || warnings.length > 0) && (
              <div className="rounded-2xl border bg-card">
                <h2 className="border-b px-4 py-3 font-sans text-base font-semibold">Relatório de validação</h2>
                <ul className="max-h-80 divide-y overflow-auto text-sm">
                  {[...errors, ...warnings].map((i, idx) => (
                    <li key={idx} className="flex gap-3 px-4 py-2.5">
                      {i.level === "erro" ? (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-label="Erro" />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-label="Aviso" />
                      )}
                      <span className="w-16 shrink-0 text-muted-foreground">Linha {i.row}</span>
                      <span>{i.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.products.length > 0 && (
              <>
                <div className="flex flex-col gap-3 rounded-2xl bg-action-soft p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-action" aria-hidden />
                    Ficheiro validado. Descarregue-o e envie-o para ser publicado na loja (substitui o catálogo importado; os
                    identificadores são preservados).
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      download("catalogo-importado.json", JSON.stringify(result.products, null, 2), "application/json")
                    }
                    className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover"
                  >
                    <Download className="h-4 w-4" aria-hidden />
                    Descarregar catálogo validado
                  </button>
                </div>
                <div>
                  <h2 className="mb-4 font-sans text-base font-semibold">Pré-visualização (primeiros 8)</h2>
                  <ProductGrid products={result.products.slice(0, 8)} />
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </>
  );
}
