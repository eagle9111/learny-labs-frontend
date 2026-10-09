import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useClassroomDisplay } from '../useClassroomDisplay';
import { BoardGridItem } from '../../interfaces/board-grid.interface';
import { boardGridService } from '../../services/board_grid.service';

const item: BoardGridItem = {id: 'old-id', contentType: 'simulation', priority: 'high', gridSpan: 12, timestamp: 'now', content: JSON.stringify({title: 'Model', code: 'original'})};

describe('board output and simulation replacement', () => {
  beforeEach(() => vi.stubGlobal('matchMedia', () => ({matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn()})));
  afterEach(() => vi.unstubAllGlobals());

  it('keeps an open mobile simulation connected to repaired board content', () => {
    const {result, rerender} = renderHook(({items}) => useClassroomDisplay(items), {initialProps: {items: [item]}});
    expect(result.current.isMobile).toBe(true);
    expect(result.current.orderedItems[0].title).toBe('Model');
    act(() => result.current.setActiveModalItem(result.current.orderedItems[0]));
    const repaired = {...item, id: 'new-id', content: JSON.stringify({title: 'Model', code: 'repaired'})};
    rerender({items: [repaired]});
    expect(result.current.activeModalItem?.id).toBe('new-id');
    expect(result.current.activeModalItem?.content).toContain('repaired');
  });

  it('expands the existing desktop runtime so changing the view preserves its state', () => {
    vi.stubGlobal('matchMedia', () => ({matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn()}));
    const {result} = renderHook(() => useClassroomDisplay([item]));
    const card = document.createElement('div'), source = document.createElement('button'), shell = document.createElement('div');
    card.setAttribute('data-board-card', ''); shell.setAttribute('data-simulation-shell', '');
    shell.requestFullscreen = vi.fn().mockResolvedValue(undefined);
    card.append(source, shell);
    act(() => result.current.openCard(item, source));
    expect(shell.requestFullscreen).toHaveBeenCalledOnce();
    expect(result.current.activeModalItem).toBeNull();
  });

  it('preserves the new server ID when replacing a simulation title', () => {
    const existing = boardGridService.withContentMetadata(item);
    const repaired = {...item, id: 'new-server-id', content: JSON.stringify({title: 'Model', code: 'repaired'})};
    const items = boardGridService.addItemWithEviction([existing], repaired, 390);
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe('new-server-id');
  });

  it('keeps failed visual output visible so the UI can explain its failure', () => {
    const {result} = renderHook(() => useClassroomDisplay([item]));
    act(() => result.current.markItemFailed(item.id));
    expect(result.current.orderedItems).toHaveLength(1);
    expect(result.current.failedItemIds.has(item.id)).toBe(true);
  });
});
