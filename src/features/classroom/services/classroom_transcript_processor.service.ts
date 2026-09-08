import { SessionTranscript } from '@/core/interfaces/session.interface';
import { TranscriptMessage } from '../interfaces/classroom.interface';
import { parseBoardAndCleanText } from '../utils/board_parser';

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
        cleanT.startsWith('[Visual Rendered:') ||
        cleanT.startsWith('[QUIZ RESPONSE') ||
        cleanT.startsWith('[THINKING') ||
        cleanT.startsWith('[THOUGHT') ||
        cleanT.toLowerCase().startsWith('<think') ||
        cleanT.toLowerCase().startsWith('<thought') ||
        cleanT.toLowerCase().startsWith('<reflection')
      ) continue;

      if (sender === 'ai') {
        const { cleanText, boardText } = parseBoardAndCleanText(cleanT);
        cleanT = cleanText || boardText || '';
        
        // Skip if still empty
        if (!cleanT) continue;
        
        let msgType: 'conversation' | 'explanation' | 'combined' = 'conversation';
        if (boardText) {
          msgType = cleanText ? 'combined' : 'explanation';
        }
        
        grouped.push({
          id: t.id,
          sender: sender,
          text: cleanT,
          timestamp: new Date(t.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          messageType: msgType,
          explanation: boardText || undefined,
        });
      } else {
        if (!cleanT) continue;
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
