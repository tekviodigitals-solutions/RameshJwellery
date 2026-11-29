export const catalogHeaders = [
  "sku",
  "name",
  "section",
  "metal",
  "weight_g",
  "making_charge",
  "image_url",
] as const;

export function readCatalogCsv(source: string) {
  const input = source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let state: "plain" | "quoted" | "closed" = "plain";
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (state === "quoted") {
      if (char === '"' && input[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') state = "closed";
      else field += char;
    } else if (char === "," || char === "\n") {
      row.push(field);
      field = "";
      state = "plain";
      if (char === "\n") {
        rows.push(row);
        row = [];
      }
    } else if (state === "closed") {
      throw new Error("Unexpected characters after a closing quote.");
    } else if (char === '"') {
      if (field) throw new Error("A quoted field must start with a quote.");
      state = "quoted";
    } else {
      field += char;
    }
  }
  if (state === "quoted") throw new Error("Unclosed quoted field.");
  if (field || row.length || state === "closed") rows.push([...row, field]);
  const [header, ...records] = rows;
  if (header?.join(",") !== catalogHeaders.join(","))
    throw new Error(`Use these CSV columns in order: ${catalogHeaders.join(", ")}.`);
  if (!records.length || records.length > 150)
    throw new Error("Each import must contain between 1 and 150 product rows.");
  return records;
}

export function csvCell(value: string | number | null | undefined) {
  const raw = String(value ?? "");
  const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}
