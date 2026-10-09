/** Preserve complete math/code blocks before repairing legacy malformed board text. */
export class BoardMarkdownService {
  public static normalize(source: string, normalizeMath: (formula: string) => string, isPartial = false): string {
    const protectedBlocks: string[] = [];
    const hold = (content: string) => {
      protectedBlocks.push(content);
      return `\uE000${protectedBlocks.length - 1}\uE001`;
    };
    const display = (body: string) => `\n\n$$\n${normalizeMath(body.trim())}\n$$\n\n`;
    let text = source.replace(/```([^\n`]*)\n([\s\S]*?)```/g, (fence, language: string, body: string) =>
      hold(/^(math|latex|tex)$/i.test(language.trim()) ? display(body) : fence));
    text = text.replace(/`[^`\n]+`/g, (code) => hold(code));
    text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_match, math: string) => display(math));
    text = text.replace(/\\\((.*?)\\\)/g, (_match, math: string) => `$${normalizeMath(math.trim())}$`);
    text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_match, math: string) => hold(display(math)));
    text = text.replace(/(?<!\$)\$([^$\n]+)\$(?!\$)/g, (_match, math: string) => hold(`$${normalizeMath(math)}$`));
    if (isPartial) {
      const unfinishedMath = text.indexOf('$');
      if (unfinishedMath >= 0) text = text.slice(0, unfinishedMath);
    }
    text = text.replace(/\\\*\\\*/g, '**').replace(/\\\*/g, '*');
    text = text.replace(/\blamda\b/gi, '\\lambda');
    text = text.replace(/\s+---\s+(?=#{1,6}\s)/g, '\n\n---\n\n');
    text = text.replace(/(?<=\S)[ \t]+(?=#{1,6}\s)/g, '\n\n');
    text = text.split('\n').map((line) => {
      if (/^\s*\${1,2}\s*$/.test(line)) return '';
      let formula = line.trim().replace(/^\$\s*/, '');
      let prefix = '';
      const dollar = line.indexOf('$');
      if (dollar >= 0) {
        prefix = line.slice(0, dollar).trim();
        formula = line.slice(dollar + 1).trim();
      }
      if (!formula.includes('\uE000') && /^(?:[A-Za-z][\w]*\s*=|\\(?:frac|dfrac|sqrt|left))/.test(formula) && formula.includes('\\')) {
        const proseStart = formula.search(/\s+(?=(?:and need|and we|the governing|which means|this means|we need|then|Let)\b)/i);
        const math = (proseStart >= 0 ? formula.slice(0, proseStart) : formula).replace(/\$\s*$/, '');
        const prose = proseStart >= 0 ? formula.slice(proseStart).trim() : '';
        return `${prefix}${display(math)}${prose}`;
      }
      return line;
    }).join('\n');
    // A partial formula stays plain until its closing delimiter arrives. Do not fabricate
    // delimiters that let KaTeX consume the following paragraph during typewriter updates.
    if (!isPartial) text = text.replace(/(^|\n)\s*\$(?=\s|$)/g, '$1');
    text = text.replace(/\uE000(\d+)\uE001/g, (_match, index: string) => protectedBlocks[Number(index)]);
    return text.replace(/\n{3,}/g, '\n\n').trim();
  }
}
