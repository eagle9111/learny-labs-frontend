const cleanPseudoCallTags = (text: string): string => {
  if (!text) return '';
  let s = text;
  // Strip <call:manage_board_grid ...>...</call:manage_board_grid> or <call ...>...</call>
  s = s.replace(/<\s*call(?::\w+)?(?:\s+[^>]*)?>[\s\S]*?(?:<\/\s*call(?::\w+)?\s*>|$)/gi, '');
  s = s.replace(/<\s*call(?::\w+)?(?:\s+[^>]*)?\/>/gi, '');
  s = s.replace(/<\/?\s*call(?::\w+)?(?:\s+[^>]*)?>/gi, '');
  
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
    const cleanText = sanitized.replace(/\[\/?BOARD(?: ADD)?\]/gi, '').replace(/\s+/g, ' ').trim();
    return { cleanText, boardText: null };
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
