import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

// Read the source JSON
const sourcePath = 'D:\\Games\\ewdevr\\acb\\bic\\DASS\\D3V3NDRA Classes\\data\\silver_zone_worksheet_1.json';
const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));

// Convert to portal format
function convertToPortalFormat(source) {
  const questions = source.questions.map((q, idx) => {
    const optionsArray = ['A', 'B', 'C', 'D'].map(key => q.options[key]);
    const correctIndex = 'ABCD'.indexOf(q.answer);
    
    let prompt = q.question_latex;
    if (q.svg) {
      // Embed SVG as a data URI or reference
      prompt += `\n\n[DIAGRAM: ${q.svg}]`;
    }
    
    return {
      id: `q${idx + 1}`,
      prompt: prompt.trim(),
      options: optionsArray,
      correctIndex: correctIndex,
      marks: q.marks
    };
  });

  return {
    title: source.title,
    description: source.subtitle,
    durationMinutes: source.duration_minutes,
    passingPercent: 50,
    maxViolations: 3,
    questions,
    totalMarks: source.total_marks
  };
}

// Convert
const portalTest = convertToPortalFormat(source);

// Save as importable JSON
const outputDir = 'D:\\Development\\D3V3NDRA eDTECH\\data\\tests';
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

const outputPath = path.join(outputDir, 'silver-zone-worksheet-1-portal.json');
fs.writeFileSync(outputPath, JSON.stringify(portalTest, null, 2));
console.log('Portal test JSON saved to:', outputPath);

// Generate PDF for past tests
async function generatePDF(test) {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  const pageWidth = 595.28; // A4 width
  const pageHeight = 841.89; // A4 height
  const margin = 50;
  const contentWidth = pageWidth - 2 * margin;
  
  let y = pageHeight - margin;
  
  function addPage() {
    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
    return page;
  }
  
  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  
  // Title
  page.drawText(sanitizeForWinAnsi(test.title), { x: margin, y, size: 18, font: boldFont, color: rgb(0, 0, 0) });
  y -= 25;
  
  page.drawText(sanitizeForWinAnsi(test.description), { x: margin, y, size: 11, font, color: rgb(0.3, 0.3, 0.3) });
  y -= 20;
  
  // Meta info
  page.drawText(`Duration: ${test.durationMinutes} minutes  |  Total Marks: ${test.totalMarks}  |  Passing: ${test.passingPercent}%`, { x: margin, y, size: 10, font, color: rgb(0.4, 0.4, 0.4) });
  y -= 30;
  
  // Questions
  for (const q of test.questions) {
    // Check if we need a new page
    if (y < margin + 100) {
      page = addPage();
    }
    
    // Question number and text
    const questionText = `${q.id}. ${sanitizeForWinAnsi(q.prompt)}`;
    const lines = wrapText(questionText, font, 11, contentWidth);
    
    for (const line of lines) {
      if (y < margin + 20) page = addPage();
      page.drawText(line, { x: margin, y, size: 11, font, color: rgb(0, 0, 0) });
      y -= 15;
    }
    
    // Options
    const optionLetters = ['A', 'B', 'C', 'D'];
    for (let i = 0; i < q.options.length; i++) {
      if (y < margin + 20) page = addPage();
      const optionText = `${optionLetters[i]}) ${sanitizeForWinAnsi(q.options[i])}`;
      page.drawText(optionText, { x: margin + 20, y, size: 10, font, color: rgb(0.2, 0.2, 0.2) });
      y -= 14;
    }
    
    // Answer key (small, at bottom of question)
    const correctLetter = optionLetters[q.correctIndex];
    page.drawText(`Answer: ${correctLetter}`, { x: margin, y, size: 9, font: boldFont, color: rgb(0, 0.5, 0) });
    y -= 25;
  }
  
  // Answer key summary at the end
  page = addPage();
  page.drawText('ANSWER KEY', { x: margin, y, size: 16, font: boldFont, color: rgb(0, 0, 0) });
  y -= 25;
  
  for (const q of test.questions) {
    if (y < margin + 20) page = addPage();
    const correctLetter = ['A', 'B', 'C', 'D'][q.correctIndex];
    page.drawText(`${q.id}. ${correctLetter}`, { x: margin, y, size: 11, font, color: rgb(0, 0, 0) });
    y -= 16;
  }
  
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

function sanitizeForWinAnsi(str) {
  return str
    .replace(/₹/g, 'Rs.')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/∘/g, ' deg ')
    .replace(/⋯/g, '...')
    .replace(/∥/g, '||')
    .replace(/∠/g, 'angle ')
    .replace(/△/g, 'triangle ')
    .replace(/≅/g, '~')
    .replace(/→/g, '->')
    .replace(/√/g, 'sqrt')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/√/g, '')
    .replace(/π/g, 'pi')
    .replace(/′/g, "'")
    .replace(/″/g, '"')
    .replace(/…/g, '...')
    .replace(/≤/g, '<=')
    .replace(/≠/g, '!=')
    .replace(/∈/g, 'in')
    .replace(/⊂/g, 'subset')
    .replace(/∪/g, 'union')
    .replace(/∩/g, 'intersect')
    .replace(/→/g, '->')
    .replace(/↓/g, 'down')
    .replace(/↑/g, 'up')
    .replace(/•/g, '*')
    .replace(/–/g, '-')
    .replace(/—/g, '-')
    .replace(/’/g, "'")
    .replace(/‘/g, "'")
    .replace(/“/g, '"')
    .replace(/”/g, '"')
    .replace(/…/g, '...');
}

function wrapText(text, font, fontSize, maxWidth) {
  const lines = [];
  // Split on explicit newlines first, then wrap each segment by width
  const segments = text.split('\n');
  for (const segment of segments) {
    const words = segment.split(' ');
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      try {
        const width = font.widthOfTextAtSize(testLine, fontSize);
        if (width > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      } catch {
        // If a character can't be encoded, split it out as its own line
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
  }
  return lines;
}

// Generate PDF
generatePDF(portalTest).then(pdfBytes => {
  const pdfPath = path.join(outputDir, 'silver-zone-worksheet-1-past-test.pdf');
  fs.writeFileSync(pdfPath, pdfBytes);
  console.log('Past test PDF saved to:', pdfPath);
  console.log('Done!');
}).catch(err => {
  console.error('PDF generation error:', err);
});