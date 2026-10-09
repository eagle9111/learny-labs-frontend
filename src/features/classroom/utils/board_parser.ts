const cleanPseudoCallTags = (text: string): string => {
  if (!text) return '';
  let s = text;

  // Strip thinking, reasoning, reflection, intent, and tool tags
  s = s.replace(/<\s*think\b[^>]*>[\s\S]*?(?:<\/\s*think\s*>|$)/gi, '');
  s = s.replace(/<\s*thought\b[^>]*>[\s\S]*?(?:<\/\s*thought\s*>|$)/gi, '');
  s = s.replace(/<\s*reflection\b[^>]*>[\s\S]*?(?:<\/\s*reflection\s*>|$)/gi, '');
  s = s.replace(/\[THINKING\][\s\S]*?(?:\[\/THINKING\]|$)/gi, '');
  s = s.replace(/\[THOUGHT\][\s\S]*?(?:\[\/THOUGHT\]|$)/gi, '');
  s = s.replace(/<\s*intent\b[^>]*>[\s\S]*?(?:<\/\s*intent\s*>|$)/gi, '');
  s = s.replace(/<\s*tools?\b[^>]*>[\s\S]*?(?:<\/\s*tools?\s*>|$)/gi, '');
  s = s.replace(/<\s*tool_call\b[^>]*>[\s\S]*?(?:<\/\s*tool_call\s*>|$)/gi, '');
  s = s.replace(/^(?:thinking\s+process|internal\s+thought|thought):\s*[\s\S]*?(?:\n\n|$)/gi, '');

  // Strip <call:manage_board_grid ...>...</call:manage_board_grid> or <call ...>...</call>
  s = s.replace(/<\s*call(?::\w+)?(?:\s+[^>]*)?>[\s\S]*?(?:<\/\s*call(?::\w+)?\s*>|$)/gi, '');
  s = s.replace(/<\s*call(?::\w+)?(?:\s+[^>]*)?\/>/gi, '');
  s = s.replace(/<\/?\s*call(?::\w+)?(?:\s+[^>]*)?>/gi, '');

  // Strip code node, simulation, and system event markers
  s = s.replace(/\[CODE NODE(?: CREATED)?\][\s\S]*?(?:\[\/CODE NODE(?: CREATED)?\]|$)/gi, '');
  s = s.replace(/\[\/?CODE NODE(?: CREATED)?\]/gi, '');
  s = s.replace(/\[SIMULATION(?: CREATED)?\][\s\S]*?(?:\[\/SIMULATION(?: CREATED)?\]|$)/gi, '');
  s = s.replace(/\[\/?SIMULATION(?: CREATED)?\]/gi, '');
  s = s.replace(/\[Visual Rendered:[^\]]*\]/gi, '');
  s = s.replace(/\[SYSTEM EVENT:[^\]]*\]/gi, '');
  
  // Strip question, section, topic, and prompt structure tags while keeping inner text intact
  s = s.replace(/<[\s\u061b;،,.\-_/]*\/?[\s\u061b;،,.\-_]*(?:question|section|topic|identity|session_state|pedagogy|pipeline|mission|scope|memory|docs|time|voice|tools)\b[^>]*>/gi, '');

  // Strip Google Gemini internal function call hallucination leaks
  s = s.replace(/call:defaultapi:\S+/gi, '');
  s = s.replace(/manageboard_g\S+/gi, '');
  
  return s;
};

/**
 * Parses [BOARD]...[/BOARD] tags from raw transcript string.
 * Returns clean spoken text and extracted board explanation content.
 */
export const parseBoardAndCleanText = (rawText: string): { cleanText: string; boardText: string | null } => {
  const sanitized = cleanPseudoCallTags(rawText);
  const boardStartIndex = sanitized.search(/\[BOARD(?: ADD)?\]/i);
  if (boardStartIndex === -1) {
    let cleanText = sanitized.replace(/\[\/?BOARD(?: ADD)?\]/gi, '').replace(/\s+/g, ' ').trim();
    let boardText: string | null = null;

    // Detect markdown table rows if present without explicit [BOARD] tags
    const tableMatch = sanitized.match(/(\|(?:\s*[^|\n]+\s*\|){2,}(?:[\s\S]*?\|(?:\s*[^|\n]+\s*\|){2,})*)/);
    if (tableMatch) {
      boardText = tableMatch[0].trim();
      // Remove raw table pipes from cleanText so transcript displays natural dialogue
      cleanText = cleanText
        .replace(/(\|(?:\s*[^|\n]+\s*\|){2,}(?:[\s\S]*?\|(?:\s*[^|\n]+\s*\|){2,})*)/g, ' ')
        .replace(/\|(?:\s*,\s*\|)+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    return { cleanText, boardText };
  }

  const afterBoard = sanitized.slice(boardStartIndex + (sanitized.match(/\[BOARD ADD\]/i) ? 11 : 7));
  const boardEndIndex = afterBoard.search(/\[\/BOARD(?: ADD)?\]/i);

  let boardContent = '';
  let textAfterBoard = '';

  if (boardEndIndex !== -1) {
    boardContent = afterBoard.slice(0, boardEndIndex);
    const endTagLength = afterBoard.match(/\[\/BOARD ADD\]/i) ? 12 : 8;
    textAfterBoard = afterBoard.slice(boardEndIndex + endTagLength);
  } else {
    boardContent = afterBoard;
  }

  const textBeforeBoard = sanitized.slice(0, boardStartIndex);
  const cleanText = `${textBeforeBoard} ${textAfterBoard}`.replace(/\[\/?BOARD(?: ADD)?\]/gi, '').replace(/\s+/g, ' ').trim();
  const boardText = boardContent.trim() || null;

  return { cleanText, boardText };
};
