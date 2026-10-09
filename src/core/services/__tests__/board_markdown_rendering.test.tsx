import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { describe, expect, it } from 'vitest';
import { TextFormattingService } from '../text_formatting.service';

const equation = String.raw`A = \frac{7}{4} - \frac{\frac{3}{4}}{\left(\frac{1}{2} - 2\right)^2}`;
const format = (text: string, partial = false) => TextFormattingService.formatForBoard(text, partial);
const render = (text: string) => renderToStaticMarkup(
  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[[rehypeKatex, { throwOnError: false }]]}>{format(format(text))}</ReactMarkdown>
);

describe('board math rendering through ReactMarkdown and KaTeX', () => {
  it('preserves valid multiline display math on repeated formatting', () => {
    const text = `Given:\n\n$$\n${equation}\n$$\n\nYour turn.`;
    expect(format(format(text))).toBe(format(text));
    const html = render(text);
    expect(html).not.toContain('katex-error');
    expect(html.match(/class="katex-display"/g)).toHaveLength(1);
    expect(html).toContain('class="mfrac"');
    expect(html).toContain('<p>Your turn.</p>');
  });
  it('repairs legacy standalone dollars and separates glued headings from prose', () => {
    const text = `We are given the expression\n$\n\n${equation}\n\nand need to simplify it. --- ### 2. Setup\nLet $ ${equation}`;
    const html = render(text);
    expect(html).not.toContain('katex-error');
    expect(html.match(/class="katex-display"/g)).toHaveLength(2);
    expect(html).toContain('<h3>2. Setup</h3>');
    expect(html).toContain('and need to simplify it.');
  });
  it('renders fenced math as fractions and leaves programming code untouched', () => {
    const text = '```math\n\\frac{17}{12}\n```\n\n```js\nconst price = "$5"; // \\frac{1}{2}\n```';
    const html = render(text);
    expect(html).toContain('class="mfrac"');
    expect(html).not.toContain('language-math');
    expect(html).toContain('language-js');
    expect(format(text)).toContain('const price = "$5"; // \\frac{1}{2}');
  });
  it('reveals a streamed formula only when it is complete', () => {
    expect(format('Given:\n\n$$\nA = \\frac{7}{', true)).toBe('Given:');
    expect(format('Given:\n\n$$\nA = \\frac{7}{4}\n$$', true)).toContain('\\frac{7}{4}');
  });
  it('does not invent a fraction from ambiguous concatenated digits', () => {
    expect(format('```math\n1712\n```')).not.toContain('\\frac');
  });
});
