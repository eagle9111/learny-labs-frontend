/**
 * Utility functions for downloading images and converting images/diagrams to PDF.
 */

function escapeHtml(text: string): string {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Cleanly prints HTML content by injecting it into a hidden off-screen iframe.
 * This triggers the browser's native PDF print dialog without opening an `about:blank` tab.
 */
function printHtmlContent(html: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '-9999px';
  iframe.style.width = '0px';
  iframe.style.height = '0px';
  iframe.style.border = '0';
  
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) return;

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  let hasPrinted = false;
  const handlePrint = () => {
    if (hasPrinted) return;
    hasPrinted = true;
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (e) {
      console.error('Print failed:', e);
    } finally {
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }
  };

  // Wait for all images in the iframe to complete loading before opening print modal
  const images = Array.from(iframeDoc.querySelectorAll('img'));
  if (images.length === 0) {
    setTimeout(handlePrint, 250);
    return;
  }

  let loadedCount = 0;
  const checkLoaded = () => {
    loadedCount++;
    if (loadedCount >= images.length) {
      setTimeout(handlePrint, 150);
    }
  };

  images.forEach((img) => {
    if (img.complete) {
      checkLoaded();
    } else {
      img.onload = checkLoaded;
      img.onerror = checkLoaded;
    }
  });

  // Safety fallback timeout in case an image load stalls
  setTimeout(handlePrint, 3000);
}

export async function downloadSingleImage(url: string, title: string): Promise<void> {
  const safeFilename = (title || 'image').replace(/[^a-zA-Z0-9_-]/g, '_');
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    const ext = url.split('.').pop()?.split('?')[0] || 'jpg';
    a.download = `${safeFilename}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  } catch {
    window.open(url, '_blank');
  }
}

export async function downloadMultipleImages(images: { title: string; image_url: string }[]): Promise<void> {
  for (let i = 0; i < images.length; i++) {
    await downloadSingleImage(images[i].image_url, images[i].title);
    if (i < images.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
}

export async function downloadImagesAsPdf(
  images: { title: string; image_url: string }[],
  pdfTitle = 'Session_Images'
): Promise<void> {
  if (images.length === 0) return;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${escapeHtml(pdfTitle)}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
          body {
            font-family: system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 0;
            background: #ffffff;
            color: #111827;
          }
          .page {
            page-break-after: always;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 85vh;
            padding: 20px 0;
            box-sizing: border-box;
          }
          .page:last-child {
            page-break-after: avoid;
          }
          .title {
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 20px;
            text-align: center;
            color: #111827;
          }
          .img-container {
            max-width: 100%;
            max-height: 80vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          img {
            max-width: 100%;
            max-height: 75vh;
            object-fit: contain;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
        </style>
      </head>
      <body>
        ${images
          .map(
            (img) => `
          <div class="page">
            <div class="title">${escapeHtml(img.title)}</div>
            <div class="img-container">
              <img src="${img.image_url}" alt="${escapeHtml(img.title)}" />
            </div>
          </div>
        `
          )
          .join('')}
      </body>
    </html>
  `;

  printHtmlContent(html);
}

export async function downloadDiagramsAsPdf(
  diagramCards: { id: string; title: string; htmlContent: string }[],
  pdfTitle = 'Session_Diagrams'
): Promise<void> {
  if (diagramCards.length === 0) return;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${escapeHtml(pdfTitle)}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
          body {
            font-family: system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 0;
            background: #ffffff;
            color: #111827;
          }
          .diagram-card {
            page-break-after: always;
            margin-bottom: 24px;
            padding: 20px;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            box-sizing: border-box;
            background: #ffffff;
          }
          .diagram-card:last-child {
            page-break-after: avoid;
          }
          .diagram-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid #f3f4f6;
            padding-bottom: 12px;
            margin-bottom: 16px;
          }
          .badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 100px;
            font-size: 13px;
            font-weight: 700;
            background: #f3f4f6;
            color: #111827;
            border: 1px solid #e5e7eb;
          }
          .content {
            overflow: auto;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
          }
          th, td {
            border: 1px solid #e5e7eb;
            padding: 8px 12px;
            text-align: left;
          }
          th {
            background: #f9fafb;
            font-weight: 600;
          }
          svg {
            max-width: 100%;
            height: auto;
          }
        </style>
      </head>
      <body>
        ${diagramCards
          .map(
            (card) => `
          <div class="diagram-card">
            <div class="diagram-header">
              <span class="badge">${escapeHtml(card.title)}</span>
            </div>
            <div class="content">
              ${card.htmlContent}
            </div>
          </div>
        `
          )
          .join('')}
      </body>
    </html>
  `;

  printHtmlContent(html);
}
