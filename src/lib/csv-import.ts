import { CATEGORIES, type CategorySlug } from "@/data/categories";
import type { Availability, Product } from "./catalog-types";
import { normalize } from "./search";

/** Columns of the import template (Portuguese, as the pharmacy fills them). */
export const IMPORT_COLUMNS = [
  "sku",
  "nome",
  "marca",
  "categoria",
  "subcategoria",
  "imagem_url",
  "descricao",
  "preco_aoa",
  "disponibilidade",
  "palavras_chave",
  "receita_medica",
  "aviso_venda",
  "destaque",
  "publicado",
] as const;

export const TEMPLATE_CSV =
  IMPORT_COLUMNS.join(";") +
  "\n" +
  [
    "EXEMPLO-001",
    "Nome do produto (exemplo — apagar esta linha)",
    "Marca",
    "Higiene e beleza",
    "",
    "https://…/imagem.jpg",
    "Descrição aprovada pela farmácia",
    "",
    "",
    "palavra1, palavra2",
    "não",
    "",
    "não",
    "não",
  ].join(";") +
  "\n";

/** Parse CSV text (comma or semicolon, quoted fields, CRLF). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const delim = (firstLine.match(/;/g)?.length ?? 0) >= (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === delim) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export function slugify(text: string) {
  return normalize(text).replace(/\s+/g, "-").slice(0, 80);
}

function yes(v: string) {
  return ["sim", "s", "yes", "y", "1", "true", "x"].includes(normalize(v));
}

function matchCategory(v: string): CategorySlug | null {
  const n = normalize(v);
  if (!n) return null;
  const c = CATEGORIES.find(
    (c) => normalize(c.slug.replace(/-/g, " ")) === n || normalize(c.name) === n || normalize(c.short) === n,
  );
  return c?.slug ?? null;
}

function parseAvailability(v: string): Availability | null | "invalid" {
  const n = normalize(v);
  if (!n) return null;
  if (["disponivel", "em stock", "sim"].includes(n)) return "disponivel";
  if (["indisponivel", "esgotado", "sem stock", "nao"].includes(n)) return "indisponivel";
  if (["por confirmar", "a confirmar", "confirmar"].includes(n)) return "por-confirmar";
  return "invalid";
}

/** Accepts "12500", "12 500", "12.500", "12.500,50", "12500.50", "12 500 Kz". */
export function parsePrice(v: string): number | null | "invalid" {
  let s = v.replace(/kz|aoa/gi, "").replace(/\s/g, "").trim();
  if (!s) return null;
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (/\.\d{3}(\.|$)/.test(s)) s = s.replace(/\./g, "");
  else s = s.replace(/,/g, "");
  const n = Number(s);
  if (!Number.isFinite(n) || n <= 0) return "invalid";
  return Math.round(n * 100) / 100;
}

export interface RowIssue {
  row: number;
  level: "erro" | "aviso";
  message: string;
}

export interface ImportResult {
  products: Product[];
  issues: RowIssue[];
  totalRows: number;
  skipped: number;
  missingColumns: string[];
}

export function validateImport(text: string): ImportResult {
  const rows = parseCsv(text);
  const issues: RowIssue[] = [];
  if (rows.length === 0) {
    return { products: [], issues: [{ row: 0, level: "erro", message: "O ficheiro está vazio." }], totalRows: 0, skipped: 0, missingColumns: [] };
  }
  const header = (rows[0] ?? []).map((h) => normalize(h).replace(/\s+/g, "_"));
  const col = (name: string) => header.indexOf(name);
  const missingColumns = ["nome", "categoria"].filter((c) => col(c) === -1);
  if (missingColumns.length) {
    return {
      products: [],
      issues: [{ row: 1, level: "erro", message: `Colunas obrigatórias em falta: ${missingColumns.join(", ")}.` }],
      totalRows: rows.length - 1,
      skipped: rows.length - 1,
      missingColumns,
    };
  }

  const products: Product[] = [];
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  let skipped = 0;

  rows.slice(1).forEach((r, idx) => {
    const line = idx + 2; // spreadsheet row number
    const get = (name: string) => (col(name) >= 0 ? (r[col(name)] ?? "").trim() : "");
    const rowErrors: string[] = [];
    const warn = (message: string) => issues.push({ row: line, level: "aviso", message });

    const name = get("nome");
    if (!name) rowErrors.push("Nome em falta.");
    const category = matchCategory(get("categoria"));
    if (!category) rowErrors.push(`Categoria inválida: "${get("categoria") || "vazia"}".`);
    const price = parsePrice(get("preco_aoa"));
    if (price === "invalid") rowErrors.push(`Preço inválido: "${get("preco_aoa")}".`);
    const availability = parseAvailability(get("disponibilidade"));
    if (availability === "invalid") rowErrors.push(`Disponibilidade inválida: "${get("disponibilidade")}".`);

    const sku = get("sku");
    const brand = get("marca");
    const id = sku ? slugify(sku) : slugify(`${brand} ${name}`);
    const nameKey = normalize(`${brand} ${name}`);
    if (id && seenIds.has(id)) rowErrors.push(sku ? `SKU duplicado: ${sku}.` : "Produto duplicado (mesmo nome e marca).");
    else if (!sku && seenNames.has(nameKey)) rowErrors.push("Produto duplicado (mesmo nome e marca).");

    if (rowErrors.length) {
      rowErrors.forEach((message) => issues.push({ row: line, level: "erro", message }));
      skipped++;
      return;
    }
    seenIds.add(id);
    seenNames.add(nameKey);

    const image = get("imagem_url");
    const description = get("descricao");
    if (!image) warn("Sem imagem.");
    if (!description) warn("Sem descrição aprovada.");
    if (!brand) warn("Sem marca.");
    const published = col("publicado") === -1 ? true : yes(get("publicado"));
    if (!published) warn("Não publicado (publicado = não).");

    products.push({
      id,
      sku: sku || undefined,
      slug: slugify(`${brand} ${name}`) || id,
      name,
      brand: brand || undefined,
      category: category!,
      subcategory: get("subcategoria") || undefined,
      image: image || undefined,
      description: description || undefined,
      priceAoa: price === null ? null : (price as number),
      availability: availability as Availability | null,
      keywords: get("palavras_chave") ? get("palavras_chave").split(/[,|]/).map((k) => k.trim()).filter(Boolean) : undefined,
      prescription: yes(get("receita_medica")),
      saleNotice: get("aviso_venda") || undefined,
      featured: yes(get("destaque")),
      published,
    });
  });

  // Keep slugs unique even when two products share brand + name but differ by SKU.
  const slugCount = new Map<string, number>();
  for (const p of products) {
    const n = (slugCount.get(p.slug) ?? 0) + 1;
    slugCount.set(p.slug, n);
    if (n > 1) p.slug = `${p.slug}-${p.id}`;
  }

  return { products, issues, totalRows: rows.length - 1, skipped, missingColumns: [] };
}
