// A small real PDF for the sample files, so preview and page selection can be tried.
export function samplePdf(title: string, pages: number) {
  const text = (size: number, y: number, value: string) => `BT /F1 ${size} Tf 60 ${y} Td (${value}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${pages} /Kids [${Array.from({ length: pages }, (_, i) => `${4 + i * 2} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  for (let page = 1; page <= pages; page++) {
    // Grey bars stand in for lines of writing, with a different pattern on each page.
    const lines = Array.from({ length: 18 }, (_, i) => `60 ${640 - i * 30} ${300 + ((page * 53 + i * 97) % 175)} 8 re f`);
    const body = [text(24, 760, title), text(48, 690, `Page ${page}`), "0.75 g", ...lines].join("\n");
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + (page - 1) * 2} 0 R >>`,
      `<< /Length ${body.length} >>\nstream\n${body}\nendstream`,
    );
  }
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((object, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const start = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`;
  return { uri: `data:application/pdf;base64,${btoa(pdf)}`, sizeBytes: pdf.length };
}
