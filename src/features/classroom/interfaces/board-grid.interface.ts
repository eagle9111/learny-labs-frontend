export type BoardContentType = 'text' | 'drawing' | 'graph' | 'formula' | 'image' | 'json_table' | 'json_chart' | 'json_quiz' | 'mermaid_diagram' | 'simulation' | 'code_node' | 'vocabulary' | 'timeline' | 'steps' | 'concept_map';
export type BoardPriority = 'high' | 'medium' | 'low';

export interface BoardGridItem {
  id: string;
  content: string;
  contentType: BoardContentType;
  priority: BoardPriority;
  gridSpan: number; // 4 for drawing/graph/image, 2 for formula, 1 or 2 for text
  timestamp: string;
  title?: string;
  description?: string;
  width?: string;
  height?: string;
}

export interface BoardGridUpdateEvent {
  type: 'board_grid_update';
  action?: 'add' | 'remove' | 'clear';
  id?: string;
  content?: string;
  content_type?: BoardContentType;
  priority?: BoardPriority;
  title?: string;
  description?: string;
  width?: string;
  height?: string;
}
