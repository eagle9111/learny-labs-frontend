/**
 * Parses [BOARD]...[/BOARD] tags from raw transcript string.
 * Returns clean spoken text and extracted board explanation content.
 */
export const parseBoardAndCleanText = (rawText: string): { cleanText: string; boardText: string | null } => {
  const boardStartIndex = rawText.search(/\[BOARD(?: ADD)?\]/i);
  if (boardStartIndex === -1) {
    const cleanText = rawText.replace(/\[\/?BOARD(?: ADD)?\]/gi, '').replace(/\s+/g, ' ').trim();
    return { cleanText, boardText: null };
  }

  const afterBoard = rawText.slice(boardStartIndex + (rawText.match(/\[BOARD ADD\]/i) ? 11 : 7));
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

  const textBeforeBoard = rawText.slice(0, boardStartIndex);
  const cleanText = `${textBeforeBoard} ${textAfterBoard}`.replace(/\[\/?BOARD(?: ADD)?\]/gi, '').replace(/\s+/g, ' ').trim();
  const boardText = boardContent.trim() || null;

  return { cleanText, boardText };
};
