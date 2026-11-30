// Puts scanned pages (JPEG pictures) into one A4 PDF.
export type ScanSheet = { jpeg: string; width: number; height: number };

// jpeg is base64 text. The result is base64 text too.
export function scanPdf(sheets: ScanSheet[]) {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Count ${sheets.length} /Kids [${sheets.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`,
  ];
  sheets.forEach(({ jpeg, width, height }, i) => {
    const [pageWidth, pageHeight] = width > height ? [842, 595] : [595, 842];
    const scale = Math.min(pageWidth / width, pageHeight / height);
    const w = (width * scale).toFixed(2), h = (height * scale).toFixed(2);
    const x = ((pageWidth - width * scale) / 2).toFixed(2), y = ((pageHeight - height * scale) / 2).toFixed(2);
    const draw = `q ${w} 0 0 ${h} ${x} ${y} cm /Scan Do Q`;
    const bytes = atob(jpeg);
    const id = 3 + i * 3;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Scan ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`,
      `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`,
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n${bytes}\nendstream`,
    );
  });
  // Every character stands for one byte, so lengths here are byte positions.
  const parts = ["%PDF-1.4\n"];
  let length = parts[0].length;
  const offsets = objects.map((object, i) => {
    const offset = length;
    const text = `${i + 1} 0 obj\n${object}\nendobj\n`;
    parts.push(text);
    length += text.length;
    return offset;
  });
  parts.push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  parts.push(offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join(""));
  parts.push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${length}\n%%EOF`);
  return btoa(parts.join(""));
}
