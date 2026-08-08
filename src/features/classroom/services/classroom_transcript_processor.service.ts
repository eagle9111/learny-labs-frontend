import { SessionTranscript } from '@/core/interfaces/session.interface';
import { TranscriptMessage } from '../interfaces/classroom.interface';

export class ClassroomTranscriptProcessorService {
  public static groupSessionTranscripts(rawTranscripts: SessionTranscript[]): TranscriptMessage[] {
    if (!Array.isArray(rawTranscripts) || rawTranscripts.length === 0) {
      return [];
    }

    const grouped: TranscriptMessage[] = [];
    for (const t of rawTranscripts) {
      const sender = t.sender === 'user' ? 'user' : 'ai';
      const last = grouped[grouped.length - 1];
      let cleanT = t.text ? t.text.replace(/<intent\b[^>]*>[\s\S]*?<\/intent>/gi, '').trim() : '';
      if (!cleanT) continue;
      if (
        cleanT.startsWith('[SESSION_') ||
        cleanT.startsWith('[SYSTEM EVENT') ||
        cleanT.startsWith('[SIMULATION CREATED]') ||
        cleanT.startsWith('[BOARD ADD]') ||
        cleanT.startsWith('[BOARD RESTORE]') ||
        cleanT.startsWith('[Visual Rendered:')
      ) continue;

      if (last && last.sender === sender) {
        const needsSpace = !last.text.endsWith(' ') && !cleanT.startsWith(' ');
        last.text = `${last.text}${needsSpace ? ' ' : ''}${cleanT}`;
      } else {
        grouped.push({
          id: t.id,
          sender: sender,
          text: cleanT,
          timestamp: new Date(t.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          messageType: 'conversation',
        });
      }
    }

    return grouped;
  }
}
