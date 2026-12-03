// Downloads rows as a CSV file the browser can open in a spreadsheet.
export function downloadCsv(name: string, rows: Record<string, string | number | undefined>[]) {
  if (!rows.length) return;
  const heads = Object.keys(rows[0]);
  const cell = (value: string | number | undefined) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const body = [heads.map(cell).join(","), ...rows.map((row) => heads.map((h) => cell(row[h])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
