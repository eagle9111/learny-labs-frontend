export class TextFormattingService {
  private static readonly SUPER_MAP: Record<string, string> = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', '*': '﹡',
    'a': 'ᵃ', 'b': 'ᵇ', 'c': 'ᶜ', 'd': 'ᵈ', 'e': 'ᵉ', 'f': 'ᶠ', 'g': 'ᵍ', 'h': 'ʰ',
    'i': 'ⁱ', 'j': 'ʲ', 'k': 'ᵏ', 'l': 'ˡ', 'm': 'ᵐ', 'n': 'ⁿ', 'o': 'ᵒ', 'p': 'ᵖ',
    'r': 'ʳ', 's': 'ˢ', 't': 'ᵗ', 'u': 'ᵘ', 'v': 'ᵛ', 'w': 'ʷ', 'x': 'ˣ', 'y': 'ʸ', 'z': 'ᶻ',
    'A': 'ᴬ', 'B': 'ᴮ', 'D': 'ᴰ', 'E': 'ᴱ', 'G': 'ᴳ', 'H': 'ᴴ', 'I': 'ᴵ', 'J': 'ᴶ',
    'K': 'ᴷ', 'L': 'ᴸ', 'M': 'ᴹ', 'N': 'ᴺ', 'O': 'ᴼ', 'P': 'ᴾ', 'R': 'ᴿ', 'T': 'ᵀ',
    'U': 'ᵁ', 'V': 'ⱽ', 'W': 'ᵂ'
  };

  private static readonly SUB_MAP: Record<string, string> = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ',
    'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ'
  };

  /**
   * Normalizes line breaks and raw string escapes like /n, \n, \\n, <br>
   * into clean Markdown and text line breaks.
   */
  public static normalizeNewlines(text: string): string {
    if (!text) return '';
    let s = text;

    // Convert literal escaped newlines (e.g. "\\n") but NEVER match LaTeX commands starting with \n (\nu, \nabla, \neq, \notin, \natural)
    s = s.replace(/\\n(?!(?:u|abla|eq|otin|atural|earrow|warrow|i)\b)/g, '\n');

    // Convert HTML break tags
    s = s.replace(/<br\s*\/?>/gi, '\n');

    // Convert stray "/n" or "/N" used accidentally by LLMs as line breaks
    s = s.replace(/(?:^|(?<=[.,;:!?\s\w]))\/[nN](?=(?:[\s\-*#1-9$a-zA-Z]|$))/g, '\n');

    return s;
  }

  /**
   * Converts LaTeX expressions and mathematical terms into clean, human-readable Unicode math.
   * Used for Speech transcripts, logs, and plain-text UI rendering.
   */
  public static formatForDisplay(text: string): string {
    if (!text) return '';

    let s = this.normalizeNewlines(text);

    // Strip thinking, reasoning, reflection, intent, and tool tags
    s = s.replace(/<\s*think\b[^>]*>[\s\S]*?(?:<\/\s*think\s*>|$)/gi, '');
    s = s.replace(/<\s*thought\b[^>]*>[\s\S]*?(?:<\/\s*thought\s*>|$)/gi, '');
    s = s.replace(/<\s*reflection\b[^>]*>[\s\S]*?(?:<\/\s*reflection\s*>|$)/gi, '');
    s = s.replace(/\[THINKING\][\s\S]*?(?:\[\/THINKING\]|$)/gi, '');
    s = s.replace(/\[THOUGHT\][\s\S]*?(?:\[\/THOUGHT\]|$)/gi, '');
    s = s.replace(/<\s*intent\b[^>]*>[\s\S]*?(?:<\/\s*intent\s*>|$)/gi, '');
    s = s.replace(/<\s*tools?\b[^>]*>[\s\S]*?(?:<\/\s*tools?\s*>|$)/gi, '');
    s = s.replace(/<\s*tool_call\b[^>]*>[\s\S]*?(?:<\/\s*tool_call\s*>|$)/gi, '');
    s = s.replace(/<[\s\u061b;،,.\-_/]*\/?[\s\u061b;،,.\-_]*(?:question|section|topic|identity|session_state|pedagogy|pipeline|mission|scope|memory|docs|time|voice|tools)\b[^>]*>/gi, '');
    s = s.replace(/^(?:thinking\s+process|internal\s+thought|thought):\s*[\s\S]*?(?:\n\n|$)/gi, '');

    // 1. Remove board tags if present
    s = s.replace(/\[BOARD(?:\s+ADD|\s+RESTORE)?\][\s\S]*?\[\/BOARD(?:\s+ADD|\s+RESTORE)?\]/gi, '');
    s = s.replace(/\[\/?BOARD(?:\s+ADD|\s+RESTORE)?\]/gi, '');

    // 2. Clean Markdown formatting for plain text speech/logs
    s = s.replace(/(\*\*|__)(.*?)\1/g, '$2');
    s = s.replace(/(\*|_)(.*?)\1/g, '$2');
    s = s.replace(/(~~)(.*?)\1/g, '$2');
    s = s.replace(/`([^`]+)`/g, '$1');
    s = s.replace(/^#+\s+/gm, '');

    // 3. Fractions: \frac{A}{B} -> A / B or A / (B)
    s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/gi, (_match, num, den) => {
      const cleanNum = num.replace(/\\text\{([^}]+)\}/gi, '$1').trim();
      const cleanDen = den.replace(/\\text\{([^}]+)\}/gi, '$1').trim();

      const formattedNum = cleanNum;
      const formattedDen = (cleanDen.includes('+') || cleanDen.includes('-') || cleanDen.includes('*') || cleanDen.includes('/') || cleanDen.includes('×') || cleanDen.includes('·')) && !cleanDen.startsWith('(')
        ? `(${cleanDen})`
        : cleanDen;

      return `${formattedNum} / ${formattedDen}`;
    });

    // 4. Superscripts & Exponents (e.g. x^{2}, 10^{5}, x^2, e^{-x})
    s = s.replace(/([a-zA-Z0-9\)])\^\{([^}]+)\}/g, (_, base, exp) => {
      const converted = exp.split('').map((char: string) => this.SUPER_MAP[char] || char).join('');
      return base + converted;
    });

    s = s.replace(/([a-zA-Z0-9\)])\^([0-9a-zA-Z\+\-]+)/g, (_, base, exp) => {
      const converted = exp.split('').map((char: string) => this.SUPER_MAP[char] || `^${char}`).join('');
      return base + converted;
    });

    // 5. Subscripts (e.g. x_{0}, H_{2}O, a_{net}, v_1, x_0)
    s = s.replace(/([a-zA-Z0-9\)])_\{([^}]+)\}/g, (_, base, sub) => {
      const converted = sub.split('').map((char: string) => this.SUB_MAP[char] || char).join('');
      return base + converted;
    });

    s = s.replace(/([a-zA-Z0-9\)])_([0-9a-zA-Z\+\-]+)/g, (_, base, sub) => {
      const converted = sub.split('').map((char: string) => this.SUB_MAP[char] || `_${char}`).join('');
      return base + converted;
    });

    // 6. Greek letters (full alphabet + uppercase + typos like lamda)
    s = s.replace(/\\lambda\b|\blamda\b/gi, 'λ');
    s = s.replace(/\\Lambda\b/g, 'Λ');
    s = s.replace(/\\alpha\b/gi, 'α');
    s = s.replace(/\\beta\b/gi, 'β');
    s = s.replace(/\\gamma\b/gi, 'γ');
    s = s.replace(/\\Gamma\b/g, 'Γ');
    s = s.replace(/\\delta\b/gi, 'δ');
    s = s.replace(/\\Delta\b/g, 'Δ');
    s = s.replace(/\\epsilon\b|\\varepsilon\b/gi, 'ε');
    s = s.replace(/\\zeta\b/gi, 'ζ');
    s = s.replace(/\\eta\b/gi, 'η');
    s = s.replace(/\\theta\b|\\vartheta\b/gi, 'θ');
    s = s.replace(/\\Theta\b/g, 'Θ');
    s = s.replace(/\\iota\b/gi, 'ι');
    s = s.replace(/\\kappa\b/gi, 'κ');
    s = s.replace(/\\mu\b/gi, 'μ');
    s = s.replace(/\\nu\b/gi, 'ν');
    s = s.replace(/\\xi\b/gi, 'ξ');
    s = s.replace(/\\Xi\b/g, 'Ξ');
    s = s.replace(/\\pi\b/gi, 'π');
    s = s.replace(/\\Pi\b/g, 'Π');
    s = s.replace(/\\rho\b/gi, 'ρ');
    s = s.replace(/\\sigma\b/gi, 'σ');
    s = s.replace(/\\Sigma\b/g, 'Σ');
    s = s.replace(/\\tau\b/gi, 'τ');
    s = s.replace(/\\upsilon\b/gi, 'υ');
    s = s.replace(/\\Upsilon\b/g, 'Υ');
    s = s.replace(/\\phi\b|\\varphi\b/gi, 'φ');
    s = s.replace(/\\Phi\b/g, 'Φ');
    s = s.replace(/\\chi\b/gi, 'χ');
    s = s.replace(/\\psi\b/gi, 'ψ');
    s = s.replace(/\\Psi\b/g, 'Ψ');
    s = s.replace(/\\omega\b/gi, 'ω');
    s = s.replace(/\\Omega\b/g, 'Ω');

    // 7. Roots and Integrals
    s = s.replace(/\\sqrt\[([^\]]+)\]\{([^}]+)\}/gi, '$1√($2)');
    s = s.replace(/\\sqrt\{([^}]+)\}/gi, '√($1)');
    s = s.replace(/\\sqrt/gi, '√');
    s = s.replace(/\\iiint/gi, '∭');
    s = s.replace(/\\iint/gi, '∬');
    s = s.replace(/\\int/gi, '∫');
    s = s.replace(/\\oint/gi, '∮');
    s = s.replace(/\\sum/gi, '∑');
    s = s.replace(/\\prod/gi, '∏');

    // 8. Math Operators & Relations
    s = s.replace(/\\cdot/gi, '·');
    s = s.replace(/\\times/gi, '×');
    s = s.replace(/\\div/gi, '÷');
    s = s.replace(/\\pm/gi, '±');
    s = s.replace(/\\mp/gi, '∓');
    s = s.replace(/\\approx/gi, '≈');
    s = s.replace(/\\equiv/gi, '≡');
    s = s.replace(/\\sim/gi, '∼');
    s = s.replace(/\\neq/gi, '≠');
    s = s.replace(/\\le\b|\\leq\b/gi, '≤');
    s = s.replace(/\\ge\b|\\geq\b/gi, '≥');
    s = s.replace(/\\infty/gi, '∞');
    s = s.replace(/\\partial/gi, '∂');
    s = s.replace(/\\nabla/gi, '∇');
    s = s.replace(/\\degree|\^\\circ/gi, '°');

    // Geometry symbols & angle notation normalization
    s = s.replace(/\\angle\b/gi, '∠');
    s = s.replace(/\bm([A-Z]{2,4})\b/g, 'm∠$1');
    s = s.replace(/\bm\s+([A-Z]{2,4})\b/g, 'm∠$1');
    s = s.replace(/\bm\s*<([A-Z]{2,4})\b/g, 'm∠$1');
    s = s.replace(/(?:\\angle|<)\s*([A-Z]{2,4})\b/g, '∠$1');
    s = s.replace(/m∠∠/g, 'm∠');

    // 9. Arrows & Logic
    s = s.replace(/\\iff\b|\\Leftrightarrow\b/gi, '⇔');
    s = s.replace(/\\implies\b|\\Rightarrow\b/gi, '⇒');
    s = s.replace(/\\Leftarrow\b/gi, '⇐');
    s = s.replace(/\\to\b|\\rightarrow\b/gi, '→');
    s = s.replace(/\\leftarrow\b/gi, '←');
    s = s.replace(/\\forall\b/gi, '∀');
    s = s.replace(/\\exists\b/gi, '∃');
    s = s.replace(/\\in\b/gi, '∈');
    s = s.replace(/\\notin\b/gi, '∉');
    s = s.replace(/\\subset\b/gi, '⊂');
    s = s.replace(/\\subseteq\b/gi, '⊆');
    s = s.replace(/\\cup\b/gi, '∪');
    s = s.replace(/\\cap\b/gi, '∩');

    // 10. LaTeX Spacing & Formatting Wrappers
    s = s.replace(/\\,/g, ' ');
    s = s.replace(/\\;/g, ' ');
    s = s.replace(/\\:/g, ' ');
    s = s.replace(/\\!/g, '');
    s = s.replace(/\\quad/g, '   ');
    s = s.replace(/\\qquad/g, '      ');
    s = s.replace(/\\left|\\right/gi, '');
    s = s.replace(/\\mathbf\{([^}]+)\}/gi, '$1');
    s = s.replace(/\\mathit\{([^}]+)\}/gi, '$1');
    s = s.replace(/\\text\{([^}]+)\}/gi, '$1');

    // 11. Strip math mode dollar signs for plain speech/text
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
    s = s.replace(/\$([^$]+)\$/g, '$1');
    
    // 12. Strip any alternative LaTeX math block delimiters
    s = s.replace(/\\\[([\s\S]*?)\\\]/g, '$1');
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1');
    
    // 13. Aggressively strip any remaining stray $ signs to ensure pure text
    s = s.replace(/\$/g, '');

    // 14. Clean spaces before apostrophe contractions (e.g. "I 'm" -> "I'm", "we 're" -> "we're", "Let 's" -> "Let's")
    s = s.replace(/([a-zA-Z0-9])\s+(['’](?:[a-zA-Z]+|\b))/g, '$1$2');

    // 15. Fix split brand names (e.g. "Lear ny" -> "Learny")
    s = s.replace(/\bLear\s+ny\b/gi, 'Learny');

    // 16. Fix spaces before punctuation
    s = s.replace(/\s+([,.:;!?])/g, '$1');

    // 17. Deduplicate identical consecutive sentences
    s = this.deduplicateConsecutiveSentences(s);

    // 18. Strip duplicate greeting blocks from multi-step tool calls
    s = this.stripDuplicateTurnGreetings(s);

    return s.trim();
  }

  private static readonly REV_SUPER_MAP: Record<string, string> = {
    '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
    '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
    '⁺': '+', '⁻': '-', '⁼': '=', '⁽': '(', '⁾': ')',
    'ⁿ': 'n', 'ⁱ': 'i', 'ˣ': 'x', 'ʸ': 'y', 'ᶻ': 'z',
    'ᵃ': 'a', 'ᵇ': 'b', 'ᶜ': 'c', 'ᵈ': 'd', 'ᵉ': 'e', 'ᶠ': 'f', 'ᵍ': 'g', 'ʰ': 'h',
    'ʲ': 'j', 'ᵏ': 'k', 'ˡ': 'l', 'ᵐ': 'm', 'ᵒ': 'o', 'ᵖ': 'p', 'ʳ': 'r', 'ˢ': 's',
    'ᵗ': 't', 'ᵘ': 'u', 'ᵛ': 'v', 'ʷ': 'w'
  };

  /**
   * Cleans and normalizes LaTeX math expressions so KaTeX parses them without syntax errors.
   * Converts Unicode math symbols (×, ², ³, ⁴, ·) and plain words inside formulas to valid LaTeX.
   */
  public static normalizeLatexForKatex(formula: string): string {
    if (!formula) return '';

    let f = formula;

    // 1. Convert prime symbols (e.g. y' -> y^\prime, f' -> f^\prime, x' -> x^\prime) for bulletproof KaTeX parsing
    f = f.replace(/([a-zA-Z])'/g, '$1^\\prime');

    // 2. Convert Unicode superscripts to ^{...} (e.g. 10²⁴ -> 10^{24})
    f = f.replace(/([0-9a-zA-Z\)])([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱˣʸᶻᵃᵇᶜᵈᵉᶠᵍʰʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷ]+)/g, (_, base, exp) => {
      const converted = exp.split('').map((ch: string) => this.REV_SUPER_MAP[ch] || ch).join('');
      return `${base}^{${converted}}`;
    });

    // 3. Convert Unicode math operators to LaTeX equivalents
    f = f.replace(/×\s*/g, '\\times ');
    f = f.replace(/·\s*/g, '\\cdot ');
    f = f.replace(/÷\s*/g, '\\div ');
    f = f.replace(/±\s*/g, '\\pm ');
    f = f.replace(/∓\s*/g, '\\mp ');
    f = f.replace(/≠\s*/g, '\\neq ');
    f = f.replace(/≤\s*/g, '\\le ');
    f = f.replace(/≥\s*/g, '\\ge ');
    f = f.replace(/≈\s*/g, '\\approx ');
    f = f.replace(/∞/g, '\\infty ');
    f = f.replace(/°/g, '^\\circ ');

    // 4. Fix common phonetic terms in math (e.g. lamda -> \lambda)
    f = f.replace(/\blamda\b/gi, '\\lambda');

    return f;
  }

  /**
   * Formats text specifically for Blackboard display cards rendered via ReactMarkdown + KaTeX.
   * Normalizes newlines, ensures LaTeX math notation is preserved and properly delimited with $ or $$,
   * heals missing opening/closing delimiters, and converts loose/unwrapped math expressions.
   */
  public static formatForBoard(text: string, isPartial: boolean = false): string {
    if (!text) return '';

    // 1. Normalize all forms of newlines
    let s = this.normalizeNewlines(text);

    // 2. Remove board tags
    s = s.replace(/\[BOARD(?:\s+ADD|\s+RESTORE)?\]/gi, '');
    s = s.replace(/\[\/BOARD(?:\s+ADD|\s+RESTORE)?\]/gi, '');

    // 3. Fix common typos in AI responses (e.g. "lamda" -> "\lambda")
    s = s.replace(/\blamda\b/gi, '\\lambda');

    // 4. Heal equations that start with '=' or LaTeX commands and have a trailing $$ without a leading $$
    // Example: "= \underbrace{...} ... - \int ... $$ So the condition becomes: $$0 = ... $$"
    s = s.replace(/(^|\n)([ \t]*)(=(?:\s*|\\)[\s\S]*?)\$\$/g, (match, prefix, indent, body) => {
      if (body.includes('$$')) return match;
      return `${prefix}${indent}$$\n${body.trim()}\n$$`;
    });

    // 5. Ensure inline prose attached to $$ is cleanly split into separate Markdown paragraphs
    s = s.replace(/([^\$\n])\$\$([A-Za-z])/g, '$1\n$$\n\n$2');
    s = s.replace(/([A-Za-z:.,])\$\$([0-9a-zA-Z\\=])/g, '$1\n\n$$\n$2');

    // 6. Normalize \frac and \dfrac blocks and scientific notations inside them
    s = s.replace(/\\d?frac\{([^}]+)\}\{([^}]+)\}/g, (_, num, den) => `\\frac{${this.normalizeLatexForKatex(num.trim())}}{${this.normalizeLatexForKatex(den.trim())}}`);

    // 7. Ensure standalone multi-line equations written with \[ ... \] are converted to $$ ... $$
    s = s.replace(/\\\[([\s\S]*?)\\\]/g, (_, formula) => `\n\n$$\n${this.normalizeLatexForKatex(formula.trim())}\n$$\n\n`);

    // 8. Ensure inline equations written with \( ... \) are converted to $ ... $
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, (_, formula) => `$${this.normalizeLatexForKatex(formula.trim())}$`);

    // 9. Normalize existing $$ ... $$ blocks
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, (_, formula) => `\n\n$$\n${this.normalizeLatexForKatex(formula.trim())}\n$$\n\n`);

    // 10. Normalize existing $ ... $ blocks
    s = s.replace(/\$([^\$\n]+)\$/g, (_, formula) => `$${this.normalizeLatexForKatex(formula)}$`);

    // 11. If isPartial is true (typewriter typing in progress), ensure math delimiters are closed so KaTeX doesn't throw parse errors
    if (isPartial) {
      const doubleCount = (s.match(/\$\$/g) || []).length;
      if (doubleCount % 2 !== 0) {
        s += '\n$$';
      } else {
        const withoutDouble = s.replace(/\$\$[\s\S]*?\$\$/g, '');
        const singleCount = (withoutDouble.match(/\$/g) || []).length;
        if (singleCount % 2 !== 0) {
          s += '$';
        }
      }
    }

    return s;
  }

  /**
   * Cleans text for Text-to-Speech (TTS), stripping Markdown, LaTeX symbols,
   * file extensions, URLs, and fixing glued punctuation so speech synthesizers
   * (like Piper or browser Web Speech API) don't speak technical punctuation aloud
   * (e.g., reading "dot", "asterisk", "slash", etc.).
   */
  public static cleanForSpeech(text: string): string {
    if (!text) return '';
    let s = text;
    // 1. Remove XML/HTML and tool tags
    s = s.replace(/<[^>]+>/g, ' ');
    // 2. Remove board tags
    s = s.replace(/\[BOARD(?:\s+ADD|\s+RESTORE)?\][\s\S]*?\[\/BOARD(?:\s+ADD|\s+RESTORE)?\]/gi, ' ');
    s = s.replace(/\[\/?BOARD(?:\s+ADD|\s+RESTORE)?\]/gi, ' ');
    // 3. Remove bare URLs
    s = s.replace(/https?:\/\/\S+|www\.\S+/g, ' ');
    // 4. Remove image links ![alt](url) -> ""
    s = s.replace(/!\[([^\]]*)\]\([^)]+\)/g, ' ');
    // 5. Replace markdown links [text](url) -> text
    s = s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    // 6. Strip file extensions
    s = s.replace(/\.(png|jpg|jpeg|gif|webp|svg|pdf|txt|md|json|py|js|ts|tsx|html|css|mp3|wav|mp4)\b/gi, '');
    // 7. Convert ellipses to natural pause
    s = s.replace(/\.{2,}/g, ', ');
    // 8. Fix glued sentence boundaries and punctuation
    s = s.replace(/([a-zA-Z\u0600-\u06FF])\.([a-zA-Z\u0600-\u06FF])/g, '$1. $2');
    s = s.replace(/([a-zA-Z\u0600-\u06FF])!([a-zA-Z\u0600-\u06FF])/g, '$1! $2');
    s = s.replace(/([a-zA-Z\u0600-\u06FF])\?([a-zA-Z\u0600-\u06FF])/g, '$1? $2');
    s = s.replace(/([a-zA-Z\u0600-\u06FF]),([a-zA-Z\u0600-\u06FF])/g, '$1, $2');
    s = s.replace(/(\d+)\.([a-zA-Z\u0600-\u06FF])/g, '$1. $2');
    // 9. Slashes
    s = s.replace(/\band\/or\b/gi, 'and or');
    s = s.replace(/(?<=[a-zA-Z])\s*\/\s*(?=[a-zA-Z])/g, ' or ');
    // 10. Bullets and dashes
    s = s.replace(/[\u2022\u2023\u25E6\u2043\u2219\u00B7\u25AA\u25AB\u25CF\u25CB\u25A0\u25A1]/g, ' ');
    s = s.replace(/^\s*[-*+]\s+/gm, '');
    s = s.replace(/\s*[—–]\s*|\s*--+\s*/g, ', ');
    s = s.replace(/^#+\s+/gm, '');
    // 11. Markdown symbols
    s = s.replace(/[*_`~#$\\]/g, ' ');
    s = s.replace(/[{}[\]()]/g, ' ');
    // 12. Trailing colons
    s = s.replace(/(?<=\w):(?=\s)/g, ',');
    // 13. Punctuation spacing and stray dots
    s = s.replace(/\s+([,.:;!?])/g, '$1');
    s = s.replace(/(?<=\s)\.(?=\s|$)/g, '');
    s = s.replace(/^\s*\.\s*/, '');
    // 14. Clean spaces before apostrophes and brand names for speech
    s = s.replace(/([a-zA-Z0-9])\s+(['’](?:[a-zA-Z]+|\b))/g, '$1$2');
    s = s.replace(/\bLear\s+ny\b/gi, 'Learny');
    s = s.replace(/\s+/g, ' ').trim();
    s = this.deduplicateConsecutiveSentences(s);
    s = this.stripDuplicateTurnGreetings(s);
    return s;
  }

  /**
   * Strips duplicated introductory greeting paragraphs that occur when an AI
   * re-introduces itself across multi-step tool execution loops.
   */
  public static stripDuplicateTurnGreetings(text: string): string {
    if (!text) return '';
    let s = text.trim();
    s = s.replace(/([.!?])([A-Z])/g, '$1 $2');

    const greetingPatterns = [
      /\bwelcome\b/i,
      /\bhello\b/i,
      /\bhi\b/i,
      /\bi'm your \w+ tutor\b/i,
      /\bi am your \w+ tutor\b/i,
      /\bi'm your tutor\b/i,
      /\bi am your tutor\b/i,
      /\bbienvenido\b/i,
      /\bhola\b/i,
      /\bbienvenue\b/i,
      /\bbonjour\b/i,
      /\bwillkommen\b/i,
      /\bhallo\b/i,
      /\bأهلاً\b/i,
      /\bمرحباً\b/i,
    ];

    for (const pattern of greetingPatterns) {
      const matches: RegExpExecArray[] = [];
      let match: RegExpExecArray | null;
      const globalPattern = new RegExp(pattern.source, 'gi');
      while ((match = globalPattern.exec(s)) !== null) {
        matches.push(match);
      }
      if (matches.length > 1) {
        const secondIdx = matches[1].index;
        if (secondIdx > 30) {
          const firstPart = s.slice(0, secondIdx).trim();
          if (firstPart && /[.!?]$/.test(firstPart)) {
            return firstPart;
          }
        }
      }
    }
    return s;
  }

  /**
   * Deduplicates identical or near-identical consecutive sentences in text.
   * Eliminates duplicate greetings or re-generated sentences from multi-step tool calls.
   */
  public static deduplicateConsecutiveSentences(text: string): string {
    if (!text) return '';
    const sentences = text.match(/[^.!?]+(?:[.!?]+(?:\s+|$)|$)/g);
    if (!sentences || sentences.length <= 1) return text;

    const result: string[] = [];
    const seenNormalized = new Set<string>();
    for (let i = 0; i < sentences.length; i++) {
      const current = sentences[i].trim();
      const prev = result.length > 0 ? result[result.length - 1].trim() : '';

      if (prev && current.toLowerCase() === prev.toLowerCase()) {
        continue;
      }
      const norm = current.toLowerCase().replace(/[^\w\s]/g, '').trim();
      if (norm.length > 15) {
        if (seenNormalized.has(norm)) {
          continue;
        }
        seenNormalized.add(norm);
      }
      result.push(sentences[i]);
    }
    return result.join('').trim();
  }

  /**
   * Safely merges existing accumulated speech text with newly recognized speech chunks.
   * Eliminates infinite repetitive loops (e.g. "can can you can you hear can you hear me")
   * that occur when browsers resend cumulative transcripts across speech recognition events.
   */
  public static mergeSpeechTranscripts(existing: string, incoming: string): string {
    const cleanExisting = (existing || '').trim();
    const cleanIncoming = (incoming || '').trim();

    if (!cleanExisting) return cleanIncoming;
    if (!cleanIncoming) return cleanExisting;

    const lowerExisting = cleanExisting.toLowerCase();
    const lowerIncoming = cleanIncoming.toLowerCase();

    // 1. Full containment: if incoming already contains/extends existing, incoming is the complete text
    if (lowerIncoming.startsWith(lowerExisting) || lowerIncoming === lowerExisting) {
      return cleanIncoming;
    }

    // 2. Reverse containment: if existing already contains incoming, existing is already fuller
    if (lowerExisting.startsWith(lowerIncoming) || lowerExisting.endsWith(lowerIncoming)) {
      return cleanExisting;
    }

    // 3. Boundary word overlap check (e.g. "can you" + "you hear me" -> "can you hear me")
    const existingWords = cleanExisting.split(/\s+/);
    const incomingWords = cleanIncoming.split(/\s+/);
    const maxOverlap = Math.min(existingWords.length, incomingWords.length);

    for (let overlap = maxOverlap; overlap > 0; overlap--) {
      const existingEnd = existingWords.slice(-overlap).map((w) => w.toLowerCase()).join(' ');
      const incomingStart = incomingWords.slice(0, overlap).map((w) => w.toLowerCase()).join(' ');
      if (existingEnd === incomingStart) {
        return [...existingWords, ...incomingWords.slice(overlap)].join(' ');
      }
    }

    // 4. If no word-level overlap, append with a single space
    return `${cleanExisting} ${cleanIncoming}`;
  }
}

