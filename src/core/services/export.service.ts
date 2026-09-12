import { SessionTranscript } from '@/core/interfaces/session.interface';
import { parseBoardAndCleanText } from '@/features/classroom/utils/board_parser';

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
  format: 'txt' | 'json' | 'md'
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
