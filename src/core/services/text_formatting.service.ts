export class TextFormattingService {

  /**
   * Formats text for UI components (Transcripts, Logs, Board text).
   * Converts LaTeX expressions into clean, human-readable math with Unicode symbols.
   */
  public static formatForDisplay(text: string): string {
    if (!text) return '';

    let s = text;

    // 1. Remove board tags if present
    s = s.replace(/\[BOARD\][\s\S]*?\[\/BOARD\]/gi, '');
    s = s.replace(/\[\/?BOARD\]/gi, '');

    // 1b. Clean Markdown bold (** / __), italic (* / _), headers (#), backticks, strikethrough for UI display
    s = s.replace(/(\*\*|__)(.*?)\1/g, '$2');
    s = s.replace(/(\*|_)(.*?)\1/g, '$2');
    s = s.replace(/(~~)(.*?)\1/g, '$2');
    s = s.replace(/`([^`]+)`/g, '$1');
    s = s.replace(/^#+\s+/gm, '');
    s = s.replace(/[*_~#]/g, '');

    // 2. Fractions: \frac{A}{B} -> A / B or A / (B)
    s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/gi, (_match, num, den) => {
      const cleanNum = num.replace(/\\text\{([^}]+)\}/gi, '$1').trim();
      const cleanDen = den.replace(/\\text\{([^}]+)\}/gi, '$1').trim();

      const formattedNum = cleanNum;
      const formattedDen = (cleanDen.includes('+') || cleanDen.includes('-')) && !cleanDen.startsWith('(')
        ? `(${cleanDen})`
        : cleanDen;

      return `${formattedNum} / ${formattedDen}`;
    });

    // 3. Superscripts / Exponents
    const superMap: Record<string, string> = {
      '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
      '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
      '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
      'n': 'ⁿ', 'i': 'ⁱ', 'x': 'ˣ'
    };

    s = s.replace(/([a-zA-Z0-9])\^([0-9nix\+\-]=?)/g, (_, base, exp) => {
      return base + (superMap[exp] || `^${exp}`);
    });

    s = s.replace(/([a-zA-Z0-9])\^\{([^}]+)\}/g, (_, base, exp) => {
      const converted = exp.split('').map((char: string) => superMap[char] || char).join('');
      return base + converted;
    });

    // 4. Common Math Symbols & Operators
    s = s.replace(/\\int/gi, '∫');
    s = s.replace(/\\oint/gi, '∮');
    s = s.replace(/\\sqrt\{([^}]+)\}/gi, '√($1)');
    s = s.replace(/\\sqrt/gi, '√');
    s = s.replace(/\\cdot/gi, '·');
    s = s.replace(/\\times/gi, '×');
    s = s.replace(/\\div/gi, '÷');
    s = s.replace(/\\pm/gi, '±');
    s = s.replace(/\\approx/gi, '≈');
    s = s.replace(/\\neq/gi, '≠');
    s = s.replace(/\\le/gi, '≤');
    s = s.replace(/\\ge/gi, '≥');
    s = s.replace(/\\infty/gi, '∞');
    s = s.replace(/\\partial/gi, '∂');

    // 5. Greek letters
    s = s.replace(/\\alpha/gi, 'α');
    s = s.replace(/\\beta/gi, 'β');
    s = s.replace(/\\gamma/gi, 'γ');
    s = s.replace(/\\delta/gi, 'δ');
    s = s.replace(/\\theta/gi, 'θ');
    s = s.replace(/\\pi/gi, 'π');
    s = s.replace(/\\sigma/gi, 'σ');
    s = s.replace(/\\omega/gi, 'ω');

    // 6. LaTeX spacing and structural commands
    s = s.replace(/\\,/g, ' ');
    s = s.replace(/\\;/g, ' ');
    s = s.replace(/\\:/g, ' ');
    s = s.replace(/\\!/g, '');
    s = s.replace(/\\quad/g, ' ');
    s = s.replace(/\\qquad/g, ' ');
    s = s.replace(/\\left|\\right/gi, '');
    s = s.replace(/\\text\{([^}]+)\}/gi, '$1');

    // 7. Strip math mode dollar signs ($...$ or $$...$$)
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
    s = s.replace(/\$([^$]+)\$/g, '$1');

    return s;
  }

  /**
   * Formats text specifically for Blackboard display card rendering.
   */
  public static formatForBoard(text: string): string {
    return this.formatForDisplay(text);
  }
}
