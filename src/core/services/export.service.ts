import { SessionTranscript } from '@/core/interfaces/session.interface';
import { parseBoardAndCleanText } from '@/features/classroom/utils/board_parser';
import { printHtmlContent } from '@/core/utils/imageToPdf';
import { TextFormattingService } from '@/core/services/text_formatting.service';

function escapeHtml(text: string): string {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const isSystemPrompt = (text: string): boolean => {
  const t = (text || '').trim();
  return (
    t.startsWith('[SESSION_') ||
    t.startsWith('[SYSTEM_') ||
    t.startsWith('[SYSTEM:') ||
    t.startsWith('[System:') ||
    t.startsWith('*[System:') ||
    t.startsWith('[IDLE_PING') ||
    t.startsWith('[USER_INTERRUPT') ||
    (t.startsWith('[') && t.endsWith(']'))
  );
};

const stripMarkdown = (text: string): string => {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    .replace(/`{1,3}(.*?)`{1,3}/g, '$1')
    .replace(/^#+\s+/gm, '')
    .trim();
};

export const exportTranscripts = (
  transcripts: SessionTranscript[],
  sessionName: string,
  format: 'txt' | 'json' | 'md' | 'pdf'
) => {
  if (!transcripts || transcripts.length === 0) return;

  const cleanTranscripts = transcripts
    .filter((t) => !isSystemPrompt(t.text))
    .map((t) => ({
      ...t,
      text: parseBoardAndCleanText(t.text).cleanText || t.text,
    }))
    .filter((t) => t.text.trim().length > 0);

  if (cleanTranscripts.length === 0) return;

  const cleanSessionFileName =
    sessionName.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_') || 'Session';

  if (format === 'pdf') {
    const pdfFileName = `${cleanSessionFileName}_Transcripts`;

    const messagesHtml = cleanTranscripts
      .map((t) => {
        const isStudent = t.sender === 'user';
        const senderName = isStudent ? 'Student' : 'Learny Labs Tutor';
        const time = new Date(t.created_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
        const bubbleClass = isStudent ? 'student-bubble' : 'tutor-bubble';
        const headerClass = isStudent ? 'student-header' : 'tutor-header';
        const cleanMsg = TextFormattingService.formatForBoard(t.text);

        return `
          <div class="message-row ${isStudent ? 'row-student' : 'row-tutor'}">
            <div class="message-bubble ${bubbleClass}">
              <div class="bubble-header ${headerClass}">
                <strong>${escapeHtml(senderName)}</strong>
                <span class="time">${escapeHtml(time)}</span>
              </div>
              <div class="bubble-content">${cleanMsg}</div>
            </div>
          </div>
        `;
      })
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(pdfFileName)}</title>
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css" />
          <style>
            @page { size: A4 portrait; margin: 15mm; }
            body {
              font-family: system-ui, -apple-system, sans-serif;
              color: #111827;
              background: #ffffff;
              line-height: 1.5;
              padding: 0;
              margin: 0;
            }
            .header {
              border-bottom: 2px solid #111827;
              padding-bottom: 12px;
              margin-bottom: 20px;
            }
            .header-title {
              font-size: 20px;
              font-weight: 800;
              color: #111827;
              margin: 0 0 4px 0;
            }
            .header-meta {
              font-size: 11px;
              color: #6b7280;
              font-weight: 600;
            }
            .chat-container {
              display: flex;
              flex-direction: column;
              gap: 12px;
            }
            .message-row {
              display: flex;
              width: 100%;
              page-break-inside: avoid;
            }
            .row-student { justify-content: flex-end; }
            .row-tutor { justify-content: flex-start; }
            .message-bubble {
              max-width: 85%;
              padding: 10px 14px;
              border-radius: 8px;
              font-size: 13px;
              box-sizing: border-box;
            }
            .student-bubble {
              background: #eff6ff;
              border: 1px solid #bfdbfe;
              color: #1e3a8a;
            }
            .tutor-bubble {
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              color: #111827;
            }
            .bubble-header {
              display: flex;
              justify-content: space-between;
              gap: 12px;
              font-size: 11px;
              margin-bottom: 4px;
              border-bottom: 1px solid rgba(0,0,0,0.06);
              padding-bottom: 3px;
            }
            .student-header { color: #2563eb; }
            .tutor-header { color: #4b5563; }
            .time { font-size: 10px; color: #9ca3af; }
            .bubble-content { word-break: break-word; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="header-title">Session Transcript: ${escapeHtml(sessionName)}</h1>
            <div class="header-meta">
              Learny Labs Classroom • Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} • ${cleanTranscripts.length} Messages
            </div>
          </div>
          <div class="chat-container">
            ${messagesHtml}
          </div>
        </body>
      </html>
    `;

    printHtmlContent(html, pdfFileName);
    return;
  }

  let content = '';
  let mimeType = 'text/plain';
  let fileExtension = 'txt';

  const title = `Transcript for Session: ${sessionName}`;

  if (format === 'json') {
    const formattedData = cleanTranscripts.map((t) => ({
      id: t.id,
      speaker: t.sender === 'user' ? 'Student' : 'AI Tutor',
      sender: t.sender,
      text: stripMarkdown(t.text),
      created_at: t.created_at,
    }));
    content = JSON.stringify(formattedData, null, 2);
    mimeType = 'application/json';
    fileExtension = 'json';
  } else if (format === 'md') {
    content = `# ${title}\n\n`;
    content += `_Generated on: ${new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}_\n\n`;
    content += `---\n\n`;
    cleanTranscripts.forEach((t) => {
      const senderName = t.sender === 'user' ? 'Student' : 'AI Tutor';
      const time = new Date(t.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      content += `### **${senderName}** _(${time})_\n\n`;
      content += `${t.text}\n\n`;
    });
    mimeType = 'text/markdown';
    fileExtension = 'md';
  } else {
    // txt
    content = `${title}\n`;
    content += `Date: ${new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}\n`;
    content += `========================================\n\n`;
    cleanTranscripts.forEach((t) => {
      const senderName = t.sender === 'user' ? 'Student' : 'AI Tutor';
      const time = new Date(t.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      content += `[${time}] ${senderName}:\n${stripMarkdown(t.text)}\n\n`;
    });
    mimeType = 'text/plain';
    fileExtension = 'txt';
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `transcript_${sessionName.replace(/\s+/g, '_').toLowerCase()}.${fileExtension}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
