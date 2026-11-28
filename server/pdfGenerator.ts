/**
 * Generates a lightweight, standards-compliant PDF 1.4 buffer containing formatted study notes
 * so seeded D3V3NDRA Classes materials open in native browser PDF viewers and download validly.
 */
function escapePdfText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

export function createStudyNotePdfBuffer(opts: {
  title: string;
  subtitle: string;
  lines: string[];
}): Buffer {
  const commands: string[] = [
    '0.012 0.137 0.337 rg',
    '0 740 612 52 re f',
    '1 1 1 rg',
    'BT /F1 16 Tf 48 762 Td (D3V3NDRA CLASSES - OFFICIAL STUDY MATERIAL) Tj ET',
    '0.012 0.137 0.337 rg',
    `BT /F1 18 Tf 48 702 Td (${escapePdfText(opts.title)}) Tj ET`,
    '0 0.557 0.961 rg',
    `BT /F1 11 Tf 48 680 Td (${escapePdfText(opts.subtitle)}) Tj ET`,
    '0.88 0.90 0.94 RG 1 w 48 666 m 564 666 l S',
    '0.043 0.141 0.302 rg',
  ];

  let y = 640;
  for (const line of opts.lines) {
    if (y < 72) break;
    commands.push(`BT /F1 11 Tf 48 ${y} Td (${escapePdfText(line)}) Tj ET`);
    y -= 20;
  }

  commands.push('0.42 0.45 0.51 rg');
  commands.push(
    'BT /F1 9 Tf 48 40 Td (D3V3NDRA Edtech Solutions - Confidential Academic Reference) Tj ET'
  );

  const streamBody = commands.join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    `5 0 obj << /Length ${Buffer.byteLength(streamBody, 'utf8')} >> stream\n${streamBody}\nendstream endobj`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${obj}\n`;
  }

  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}
