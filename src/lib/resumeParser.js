import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Point the pdfjs worker at the file copied to public/
pdfjsLib.GlobalWorkerOptions.workerSrc = chrome.runtime.getURL('pdf.worker.min.mjs');

/**
 * Parse a PDF or DOCX File object and return its full text content.
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function parseResume(file) {
  if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
    return parsePdf(file);
  }
  if (
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    file.name.endsWith('.docx')
  ) {
    return parseDocx(file);
  }
  throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
}

async function parsePdf(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(' ');
    pages.push(pageText);
  }
  return pages.join('\n');
}

async function parseDocx(file) {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}
