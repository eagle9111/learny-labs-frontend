import { SessionTranscript } from '@/core/interfaces/session.interface';

export const exportTranscripts = (
  transcripts: SessionTranscript[],
  sessionName: string,
  format: 'txt' | 'json' | 'md'
) => {
  let content = '';
  let mimeType = 'text/plain';
  let fileExtension = 'txt';

  const title = `Transcript for Session: ${sessionName}`;

  if (format === 'json') {
    content = JSON.stringify(transcripts, null, 2);
    mimeType = 'application/json';
    fileExtension = 'json';
  } else if (format === 'md') {
    content = `# ${title}\n\n`;
    content += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
    content += `---\n\n`;
    transcripts.forEach((t) => {
      const senderName = t.sender === 'user' ? 'You' : 'AI Tutor';
      const time = new Date(t.created_at).toLocaleTimeString();
      content += `### **${senderName}** _(${time})_\n`;
      content += `${t.text}\n\n`;
    });
    mimeType = 'text/markdown';
    fileExtension = 'md';
  } else {
    // txt
    content = `${title}\n`;
    content += `Generated on: ${new Date().toLocaleDateString()}\n`;
    content += `========================================\n\n`;
    transcripts.forEach((t) => {
      const senderName = t.sender === 'user' ? 'You' : 'AI Tutor';
      const time = new Date(t.created_at).toLocaleTimeString();
      content += `[${time}] ${senderName}:\n${t.text}\n\n`;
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
