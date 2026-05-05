const number1El = document.getElementById('number1');
const number2El = document.getElementById('number2');
const sumButton = document.getElementById('sumButton');
const downloadButton = document.getElementById('downloadButton');
const resultDisplay = document.getElementById('resultDisplay');

let currentResult = 0;

function updateResult(value) {
  currentResult = value;
  resultDisplay.textContent = value;
  downloadButton.disabled = false;
}

function calculateSum() {
  const value1 = parseFloat(number1El.value);
  const value2 = parseFloat(number2El.value);

  if (Number.isNaN(value1) || Number.isNaN(value2)) {
    alert('Por favor ingresa ambos números.');
    return;
  }

  const sum = value1 + value2;
  updateResult(sum);
}

function createPdfContent(text) {
  const encoder = new TextEncoder();
  const pageWidth = 595;
  const header = '%PDF-1.3\n';

  function getTextWidth(value, fontSize) {
    const averageWidth = 0.55; // aproximación para Helvetica en unidades em
    return Math.round(value.length * fontSize * averageWidth);
  }

  function centerX(value, fontSize) {
    return Math.round((pageWidth - getTextWidth(value, fontSize)) / 2);
  }

  const title = 'JUNICE RESULTADO';
  const subtitle = 'Suma profesional de dos números';
  const resultText = text;

  function escapePdfText(value) {
    return value.replace(/([()\\])/g, '\\$1');
  }

  const streamLines = [
    'BT\n',
    '/F1 32 Tf\n',
    `1 0 0 1 ${centerX(title, 32)} 730 Tm\n`,
    `(${escapePdfText(title)}) Tj\n`,
    '/F1 18 Tf\n',
    `1 0 0 1 ${centerX(subtitle, 18)} 694 Tm\n`,
    `(${escapePdfText(subtitle)}) Tj\n`,
    '/F1 48 Tf\n',
    `1 0 0 1 ${centerX(resultText, 48)} 620 Tm\n`,
    `(${escapePdfText(resultText)}) Tj\n`,
    '/F1 12 Tf\n',
    `1 0 0 1 ${centerX('Generado por JUNICE', 12)} 580 Tm\n`,
    `(Generado por JUNICE) Tj\n`,
    'ET\n'
  ];

  const stream = streamLines.join('');
  const streamLength = new TextEncoder().encode(stream).length;

  const content = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamLength} >>\nstream\n${stream}endstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
  ];

  let xrefOffset = header.length;
  let body = header;
  const objects = [];
  let position = xrefOffset;

  for (let i = 0; i < content.length; i += 1) {
    objects.push(position);
    body += content[i];
    position += content[i].length;
  }

  const xrefStart = position;
  body += 'xref\n0 6\n0000000000 65535 f \n';
  for (let i = 0; i < objects.length; i += 1) {
    body += objects[i].toString().padStart(10, '0') + ' 00000 n \n';
  }
  body += 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'.concat(xrefStart, '\n%%EOF');

  return encoder.encode(body);
}

function downloadPdf() {
  const text = currentResult.toString();
  const pdfData = createPdfContent(text);
  const blob = new Blob([pdfData], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'resultado-junice.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

sumButton.addEventListener('click', calculateSum);
downloadButton.addEventListener('click', downloadPdf);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js')
      .then(() => console.log('Service worker registrado'))
      .catch(error => console.log('Error registrando service worker:', error));
  });
}
