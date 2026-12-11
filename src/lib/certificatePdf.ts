import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export async function exportCertificateToPdf(element: HTMLElement, fileName: string): Promise<void> {
  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  // A4 Landscape dimensions: 297mm x 210mm
  pdf.addImage(dataUrl, 'PNG', 0, 0, 297, 210);
  pdf.save(fileName);
}
