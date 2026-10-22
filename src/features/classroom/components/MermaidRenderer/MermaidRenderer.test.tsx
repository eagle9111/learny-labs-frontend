import { act, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import mermaid from 'mermaid';
import { MermaidRenderer, sanitizeMermaid } from './MermaidRenderer';

vi.mock('mermaid', () => ({ default: { initialize: vi.fn(), render: vi.fn() } }));
const svg = '<svg viewBox="0 0 1400 600"><text>Tree</text></svg>';

beforeEach(() => vi.mocked(mermaid.render).mockReset());

describe('diagram syntax', () => {
  it.each([
    'mindmap\n  root((Life))\n    Plants\n      Trees\n    Animals',
    'flowchart TD\n A((Root)) --> B[(Storage)]\n A --> C[[Subroutine]]\n A --> D{{Choice}}',
    'classDiagram\n class Tree {\n +insert(value)\n }',
    'erDiagram\n TREE {\n int id\n }',
    'timeline\n title Growth\n Seed : Plant',
    'gitGraph\n commit',
    'journey\n title Learning\n section Start\n Read: 5: Student',
    'quadrantChart\n title Overview',
    '---\ntitle: Life\n---\nmindmap\n  root((Life))\n    Trees',
  ])('preserves valid Mermaid source: %s', async (source) => {
    const actual = await vi.importActual<typeof import('mermaid')>('mermaid');
    actual.default.initialize({startOnLoad: false});
    expect(sanitizeMermaid('```mermaid\n' + source + '\n```')).toBe(source);
    await expect(actual.default.parse(sanitizeMermaid(source))).resolves.toBeTruthy();
  });
});

describe('diagram rendering', () => {
  it('keeps a wide tree readable', async () => {
    vi.mocked(mermaid.render).mockResolvedValue({svg, diagramType: 'flowchart-v2'});
    const {container} = render(<MermaidRenderer content={'flowchart TD\n A --> B'} />);
    await waitFor(() => expect(container.querySelector('svg')?.style.width).toBe('1400px'));
    expect(container.querySelector('svg')?.style.maxWidth).toBe('none');
  });

  it('recovers from fallback when corrected content arrives', async () => {
    vi.mocked(mermaid.render).mockRejectedValueOnce(new Error('invalid'));
    const {container, rerender} = render(<MermaidRenderer content="broken" />);
    await screen.findByText('Diagram Overview');
    vi.mocked(mermaid.render).mockResolvedValueOnce({svg, diagramType: 'flowchart-v2'});
    rerender(<MermaidRenderer content={'flowchart TD\n A --> B'} />);
    await waitFor(() => expect(container.querySelector('svg')).toBeTruthy());
    expect(screen.queryByText('Diagram Overview')).toBeNull();
    expect(container.querySelector('svg')?.parentElement?.hidden).toBe(false);
  });

  it('only repairs special characters in simple flowchart labels after a parse error', async () => {
    vi.mocked(mermaid.render).mockRejectedValueOnce(new Error('invalid label'))
      .mockResolvedValueOnce({svg, diagramType: 'flowchart-v2'});
    render(<MermaidRenderer content={'flowchart TD\n A[Root (start)] --> B((Leaf))'} />);
    await waitFor(() => expect(mermaid.render).toHaveBeenCalledTimes(2));
    expect(vi.mocked(mermaid.render).mock.calls[1][1]).toBe('flowchart TD\n A["Root (start)"] --> B((Leaf))');
  });

  it('does not let an old render overwrite newer content', async () => {
    let finish!: (value: Awaited<ReturnType<typeof mermaid.render>>) => void;
    vi.mocked(mermaid.render).mockReturnValueOnce(new Promise(resolve => {finish = resolve;}))
      .mockResolvedValueOnce({svg, diagramType: 'flowchart-v2'});
    const {container, rerender} = render(<MermaidRenderer content={'flowchart TD\n A --> B'} />);
    rerender(<MermaidRenderer content={'flowchart TD\n C --> D'} />);
    await waitFor(() => expect(container.querySelector('svg text')?.textContent).toBe('Tree'));
    await act(async () => finish({svg: '<svg><text>Old</text></svg>', diagramType: 'flowchart-v2'}));
    expect(container.querySelector('svg text')?.textContent).toBe('Tree');
  });
});
