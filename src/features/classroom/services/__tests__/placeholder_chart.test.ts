import { describe, expect, it } from 'vitest';
import { boardGridService } from '../board_grid.service';

describe('legacy fallback chart suppression', () => {
  it('does not add the invented Sample/100 card to the board', () => {
    const item = {id:'placeholder', timestamp:'00:00', contentType:'json_chart' as const, priority:'medium' as const,
      content:JSON.stringify({type:'bar',data:[{name:'Sample',value:100}]})};
    expect(boardGridService.addItemWithEviction([], item, 1200)).toEqual([]);
    expect(boardGridService.isLegacyPlaceholderChart(item)).toBe(true);
    expect(boardGridService.isLegacyPlaceholderChart({...item,content:JSON.stringify({type:'bar',title:'Measured force',data:[{name:'Sample',value:100}]})})).toBe(false);
  });
});
