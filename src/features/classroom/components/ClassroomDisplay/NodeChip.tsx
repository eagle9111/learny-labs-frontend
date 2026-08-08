import React, { useState } from 'react';
import {
  Table2,
  BarChart3,
  Workflow,
  PencilRuler,
  Image as ImageIcon,
  Binary,
  FileText,
  Maximize2,
  Sparkles,
  Plus,
  X
} from 'lucide-react';
import { BoardGridItem, BoardContentType } from '../../interfaces/board-grid.interface';
import styles from './ClassroomDisplay.module.css';

interface NodeChipProps {
  item: BoardGridItem;
  onExpandToggle: () => void;
  onOpenModal: () => void;
  onPointerDownHandle?: (e: React.PointerEvent) => void;
}

const renderContentTypeIcon = (type: BoardContentType) => {
  switch (type) {
    case 'simulation':
      return <Sparkles className={styles.nodeIconSvg} size={18} />;
    case 'json_table':
      return <Table2 className={styles.nodeIconSvg} size={18} />;
    case 'json_chart':
      return <BarChart3 className={styles.nodeIconSvg} size={18} />;
    case 'mermaid_diagram':
      return <Workflow className={styles.nodeIconSvg} size={18} />;
    case 'drawing':
    case 'graph':
      return <PencilRuler className={styles.nodeIconSvg} size={18} />;
    case 'image':
      return <ImageIcon className={styles.nodeIconSvg} size={18} />;
    case 'formula':
      return <Binary className={styles.nodeIconSvg} size={18} />;
    default:
      return <FileText className={styles.nodeIconSvg} size={18} />;
  }
};

export const NodeChip: React.FC<NodeChipProps> = ({ item, onExpandToggle, onOpenModal, onPointerDownHandle }) => {
  const [showMenu, setShowMenu] = useState(false);

  const handleNodeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu((prev) => !prev);
  };

  const handlePointerDownBadge = (e: React.PointerEvent) => {
    if (onPointerDownHandle) {
      onPointerDownHandle(e);
    }
  };

  return (
    <div className={styles.floatingNodeWrapper}>
      <div
        className={`${styles.floatingIconNode} ${showMenu ? styles.floatingIconNodeActive : ''}`}
        onClick={handleNodeClick}
        onPointerDown={handlePointerDownBadge}
      >
        <div className={styles.simpleNodeBadge}>
          {renderContentTypeIcon(item.contentType)}
        </div>
      </div>

      {showMenu && (
        <div className={styles.nodeActionPopover} onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
          <button
            className={styles.popoverActionBtn}
            onClick={() => { setShowMenu(false); onExpandToggle(); }}
            title="Expand card on board"
          >
            <Plus size={14} />
            <span>Expand</span>
          </button>
          <button
            className={styles.popoverActionBtn}
            onClick={() => { setShowMenu(false); onOpenModal(); }}
            title="Inspect in full modal"
          >
            <Maximize2 size={14} />
            <span>Inspect</span>
          </button>
          <button
            className={styles.popoverCloseBtn}
            onClick={() => setShowMenu(false)}
            title="Close menu"
          >
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  );
};
