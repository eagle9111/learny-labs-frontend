'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Workflow, Table2, BarChart3, PencilRuler, FileText, Square, CheckSquare, X, Check, Loader2, SlidersHorizontal } from 'lucide-react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { Select } from '@/core/shared/components/Select/Select';
import { useSessionMedia } from '../../hooks/useSessionMedia';
import { DiagramContentType, SessionDiagram } from '@/core/interfaces/session.interface';
import { JsonTableRenderer } from '@/features/classroom/components/JsonTableRenderer/JsonTableRenderer';
import { JsonChartRenderer } from '@/features/classroom/components/JsonChartRenderer/JsonChartRenderer';
import { MermaidRenderer } from '@/features/classroom/components/MermaidRenderer/MermaidRenderer';
import { downloadDiagramsAsPdf } from '@/core/utils/imageToPdf';
import { sanitizeSvg } from '@/core/utils/sanitizer';
import { ProjectMediaSkeleton } from '../../components/skeletons/ProjectMediaSkeleton/ProjectMediaSkeleton';
import styles from '../ProjectViews.module.css';

const CONTENT_TYPE_LABELS: Record<string, string> = {
  [DiagramContentType.JSON_TABLE]: 'Table',
  [DiagramContentType.JSON_CHART]: 'Chart',
  [DiagramContentType.MERMAID_DIAGRAM]: 'Diagram',
  [DiagramContentType.GRAPH]: 'Graph',
  [DiagramContentType.DIAGRAM]: 'Diagram',
  [DiagramContentType.DRAWING]: 'Drawing',
};

const renderContentTypeIcon = (type: string) => {
  switch (type) {
    case DiagramContentType.JSON_TABLE:
      return <Table2 size={16} />;
    case DiagramContentType.JSON_CHART:
      return <BarChart3 size={16} />;
    case DiagramContentType.MERMAID_DIAGRAM:
      return <Workflow size={16} />;
    case DiagramContentType.GRAPH:
    case DiagramContentType.DIAGRAM:
    case DiagramContentType.DRAWING:
      return <PencilRuler size={16} />;
    default:
      return <FileText size={16} />;
  }
};

const renderDiagramContent = (contentType: string, content: string) => {
  switch (contentType) {
    case DiagramContentType.JSON_TABLE:
      return <JsonTableRenderer content={content} />;
    case DiagramContentType.JSON_CHART:
      return (
        <div className={styles.diagramChartWrapper}>
          <JsonChartRenderer content={content} />
        </div>
      );
    case DiagramContentType.MERMAID_DIAGRAM:
      return <MermaidRenderer content={content} />;
    case DiagramContentType.GRAPH:
    case DiagramContentType.DIAGRAM:
    case DiagramContentType.DRAWING:
      if (content.trim().startsWith('<svg') || content.trim().startsWith('<?xml')) {
        return (
          <div
            className={styles.diagramSvgWrapper}
            dangerouslySetInnerHTML={{ __html: sanitizeSvg(content) }}
          />
        );
      }
      if (content.includes('graph') || content.includes('flowchart') || content.includes('sequenceDiagram')) {
        return <MermaidRenderer content={content} />;
      }
      return (
        <div className={styles.diagramTextContent}>
          <pre>{content}</pre>
        </div>
      );
    default:
      return (
        <div className={styles.diagramTextContent}>
          <pre>{content}</pre>
        </div>
      );
  }
};

export const ProjectMediaDiagramsView = () => {
  const project = useProjectDetailsStore((s) => s.project);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedDiagramIds, setSelectedDiagramIds] = useState<string[]>([]);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  
  const {
    diagrams,
    isLoadingDiagrams,
    isLoadingMoreDiagrams,
    hasMoreDiagrams,
    diagramTotal,
    diagramPage,
    loadDiagrams,
  } = useSessionMedia();

  useEffect(() => {
    if (!selectedSessionId && project?.sessions && project.sessions.length > 0) {
      const sorted = [...project.sessions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSelectedSessionId(sorted[0].id);
    }
  }, [project?.sessions, selectedSessionId]);

  // Load diagrams when session or typeFilter changes
  useEffect(() => {
    if (selectedSessionId) {
      loadDiagrams(selectedSessionId, typeFilter, 1, false);
      setSelectedDiagramIds([]);
    }
  }, [selectedSessionId, typeFilter, loadDiagrams]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (
      scrollHeight - scrollTop <= clientHeight + 150 &&
      hasMoreDiagrams &&
      !isLoadingMoreDiagrams &&
      !isLoadingDiagrams
    ) {
      loadDiagrams(selectedSessionId, typeFilter, diagramPage + 1, true);
    }
  };

  const selectedDiagrams = useMemo(() => {
    return diagrams.filter((d) => selectedDiagramIds.includes(d.id));
  }, [diagrams, selectedDiagramIds]);

  const isAllSelected = useMemo(() => {
    return diagrams.length > 0 && selectedDiagramIds.length === diagrams.length;
  }, [diagrams, selectedDiagramIds]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedDiagramIds([]);
    } else {
      setSelectedDiagramIds(diagrams.map((d) => d.id));
    }
  };

  const toggleSelectDiagram = (id: string) => {
    setSelectedDiagramIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleExportSinglePdf = (d: SessionDiagram) => {
    const el = document.getElementById(`diagram-card-${d.id}`);
    const htmlContent = el ? el.innerHTML : `<pre>${d.content}</pre>`;
    const label = CONTENT_TYPE_LABELS[d.content_type] || d.content_type;
    downloadDiagramsAsPdf(
      [{ id: d.id, title: label, htmlContent }],
      `${label}_${d.id.slice(0, 6)}.pdf`
    );
  };

  const handleExportSelectedPdf = () => {
    const itemsToExport = selectedDiagrams.length > 0 ? selectedDiagrams : diagrams;
    if (itemsToExport.length === 0) return;
    const cards = itemsToExport.map((d) => {
      const el = document.getElementById(`diagram-card-${d.id}`);
      const htmlContent = el ? el.innerHTML : `<pre>${d.content}</pre>`;
      const label = CONTENT_TYPE_LABELS[d.content_type] || d.content_type;
      return { id: d.id, title: label, htmlContent };
    });
    downloadDiagramsAsPdf(cards, 'session_diagrams.pdf');
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const filterOptions = [
    { value: 'all', label: 'All Diagram Types' },
    { value: 'json_table', label: 'Tables Only' },
    { value: 'json_chart', label: 'Charts Only' },
    { value: 'mermaid_diagram', label: 'Mermaid Diagrams' },
    { value: 'drawing_graph', label: 'Drawings & Graphs' },
  ];

  if (!project) {
    return <ProjectMediaSkeleton />;
  }

  return (
    <div className={styles.transcriptsTabContent}>
      <div className={styles.transcriptsSidebarCard}>
        {/* Unified Header & Controls Bar */}
        <div className={styles.mediaUnifiedHeader}>
          <div className={styles.mediaHeaderTitleSection}>
            <div className={styles.mediaHeaderIconBadge}>
              <Workflow size={18} />
            </div>
            <div className={styles.mediaHeaderMeta}>
              <h3 className={styles.mediaHeaderHeading}>Session Diagrams</h3>
              <span className={styles.mediaHeaderSubtext}>
                {selectedSessionId && diagrams.length > 0
                  ? `${diagramTotal || diagrams.length} formatted diagram${
                      (diagramTotal || diagrams.length) > 1 ? 's' : ''
                    }`
                  : selectedSessionId
                  ? 'No diagrams'
                  : 'Select a session'}
              </span>
            </div>
          </div>

          <div className={`${styles.mediaHeaderControlsSection} ${selectedDiagramIds.length > 0 ? styles.mediaHeaderControlsWithSelection : ''}`}>
            {/* Session Selector */}
            <div className={styles.mediaSessionSelectWrapper}>
              <Select
                options={[
                  { value: '', label: 'Select session...' },
                  ...(project?.sessions || []).map((s) => ({ value: s.id, label: s.name })),
                ]}
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                searchable={false}
                variant="sm"
              />
            </div>

            {/* Desktop Type Filter Selector */}
            {selectedSessionId && (
              <div className={`${styles.mediaSessionSelectWrapper} ${styles.desktopDiagramFilter}`}>
                <Select
                  options={filterOptions}
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  searchable={false}
                  variant="sm"
                />
              </div>
            )}

            {/* Mobile Filter Button (Bottom Sheet Trigger) */}
            {selectedSessionId && (
              <button
                type="button"
                className={`${styles.mobileFilterBtn} ${typeFilter !== 'all' ? styles.mobileFilterBtnActive : ''} ${styles.mobileDiagramFilterBtn}`}
                onClick={() => setIsMobileFilterOpen(true)}
                title="Filter Diagrams"
              >
                <SlidersHorizontal size={15} />
                <span>Filter</span>
              </button>
            )}

            {/* Select All & Action Buttons */}
            {selectedSessionId && diagrams.length > 0 && (
              <div className={styles.mediaHeaderActions}>
                {selectedDiagramIds.length > 0 ? (
                  <div className={styles.mediaActiveSelectionBar}>
                    <span className={styles.mediaSelectedCountBadge}>
                      {selectedDiagramIds.length} Selected
                    </span>

                    <button
                      type="button"
                      className={styles.mediaActionPillBtn}
                      onClick={handleExportSelectedPdf}
                      title="Export Selected Diagrams to PDF"
                    >
                      <FileText size={14} />
                      <span>To PDF</span>
                    </button>

                    <button
                      type="button"
                      className={styles.mediaCancelSelectionBtn}
                      onClick={() => setSelectedDiagramIds([])}
                      title="Deselect All"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      className={styles.mediaSelectAllPillBtn}
                      onClick={toggleSelectAll}
                      title="Select All Diagrams"
                    >
                      <Square size={15} />
                      <span>Select All</span>
                    </button>

                    <button
                      type="button"
                      className={`${styles.mediaActionPillBtn} ${styles.desktopExportBtn}`}
                      onClick={handleExportSelectedPdf}
                      title="Export All to PDF"
                    >
                      <FileText size={14} />
                      <span>To PDF</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Filter Bottom Sheet */}
        {isMobileFilterOpen && (
          <>
            <div className={styles.filterModalOverlay} onClick={() => setIsMobileFilterOpen(false)} />
            <div className={styles.filterModalContent}>
              <div className={styles.filterModalHeader}>
                <h4>Filter Diagrams</h4>
                <button className={styles.closeModalBtn} onClick={() => setIsMobileFilterOpen(false)} aria-label="Close modal">
                  <X size={20} />
                </button>
              </div>
              <div className={styles.filterModalBody}>
                <div className={styles.exportModalList}>
                  {filterOptions.map((opt) => {
                    const isActive = typeFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`${styles.exportModalItem} ${isActive ? styles.diagramFilterItemActive : ''}`}
                        onClick={() => {
                          setTypeFilter(opt.value);
                          setIsMobileFilterOpen(false);
                        }}
                      >
                        <div className={styles.exportModalItemContent}>
                          <span className={styles.exportModalItemTitle}>{opt.label}</span>
                        </div>
                        {isActive && <Check size={18} color="var(--color-brand-primary)" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        <div className={styles.transcriptsSidebarCardBody}>
          {/* Diagrams Content */}
          <div className={styles.mediaContentArea} onScroll={handleScroll}>
            {!selectedSessionId ? (
              <div className={styles.emptyTranscriptState}>
                <p>Select a session to view its diagrams and tables.</p>
              </div>
            ) : isLoadingDiagrams ? (
              <div className={styles.mediaDiagramSkeletonList}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className={styles.mediaDiagramSkeletonCard}>
                    <div className={styles.mediaDiagramSkeletonHeader}>
                      <div className={styles.mediaDiagramSkeletonBadge} />
                      <div className={styles.mediaDiagramSkeletonAction} />
                    </div>
                    <div className={styles.mediaDiagramSkeletonBody} />
                  </div>
                ))}
              </div>
            ) : diagrams.length === 0 ? (
              <div className={styles.emptyTranscriptState}>
                <Workflow size={32} className={styles.emptyStateIcon} />
                <p>
                  {typeFilter !== 'all'
                    ? 'No diagrams match the selected type filter.'
                    : 'No diagrams or tables found for this session.'}
                </p>
              </div>
            ) : (
              <>
                <div className={styles.mediaDiagramList}>
                  {diagrams.map((d) => {
                    const isSelected = selectedDiagramIds.includes(d.id);
                    return (
                      <div
                        key={d.id}
                        className={`${styles.mediaDiagramCard} ${
                          isSelected ? styles.mediaImageCardSelected : ''
                        }`}
                      >
                        <div className={styles.mediaDiagramHeader}>
                          <div className={styles.mediaDiagramHeaderLeftGroup}>
                            <div
                              className={`${styles.cardCheckboxBadge} ${styles.diagramCardCheckbox} ${
                                isSelected ? styles.cardCheckboxSelected : ''
                              }`}
                              onClick={() => toggleSelectDiagram(d.id)}
                              title={isSelected ? 'Deselect' : 'Select'}
                            >
                              {isSelected ? <Check size={14} /> : null}
                            </div>

                            <div className={styles.mediaDiagramBadge}>
                              {renderContentTypeIcon(d.content_type)}
                              <span>
                                {CONTENT_TYPE_LABELS[d.content_type] || d.content_type}
                              </span>
                            </div>
                          </div>

                          <div className={styles.mediaDiagramCardHeaderRight}>
                            <button
                              type="button"
                              className={styles.diagramCardActionBtn}
                              onClick={() => handleExportSinglePdf(d)}
                              title="Export this diagram to PDF"
                            >
                              <FileText size={13} />
                              <span>To PDF</span>
                            </button>

                            <span className={styles.mediaDiagramDate}>
                              {formatDate(d.created_at)}
                            </span>
                          </div>
                        </div>

                        <div
                          id={`diagram-card-${d.id}`}
                          className={styles.mediaDiagramBody}
                        >
                          {renderDiagramContent(d.content_type, d.content)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {isLoadingMoreDiagrams && (
                  <div className={styles.mediaLoadingMoreSpinner}>
                    <Loader2 size={22} className={styles.spinnerIcon} />
                    <span>Loading more diagrams...</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
