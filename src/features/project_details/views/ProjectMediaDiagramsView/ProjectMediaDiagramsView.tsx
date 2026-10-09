'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Workflow, Table2, BarChart3, PencilRuler, FileText, Square, CheckSquare, X, Check, Loader2, SlidersHorizontal, ChevronDown, Calendar, Trash2 } from 'lucide-react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { SessionFilterPill } from '../../components/SessionFilterPill/SessionFilterPill';
import { SegmentedControl } from '@/core/shared/components/SegmentedControl/SegmentedControl';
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
  const selectedSessionId = useProjectDetailsStore((s) => s.selectedMediaSessionId);
  const setSelectedSessionId = useProjectDetailsStore((s) => s.setSelectedMediaSessionId);
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedDiagramIds, setSelectedDiagramIds] = useState<string[]>([]);
  const [isMobileFilterSheetOpen, setIsMobileFilterSheetOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const {
    diagrams,
    isLoadingDiagrams,
    isLoadingMoreDiagrams,
    hasMoreDiagrams,
    diagramTotal,
    diagramPage,
    loadDiagrams,
    removeDiagram,
    removeBatchDiagrams,
  } = useSessionMedia();

  const handleDeleteSingle = async (diagramId: string) => {
    if (!selectedSessionId || isDeleting) return;
    if (window.confirm('Are you sure you want to delete this diagram?')) {
      setIsDeleting(true);
      try {
        const ok = await removeDiagram(selectedSessionId, diagramId);
        if (ok) {
          setSelectedDiagramIds((prev) => prev.filter((id) => id !== diagramId));
        }
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleDeleteBatch = async () => {
    if (!selectedSessionId || selectedDiagramIds.length === 0 || isDeleting) return;
    if (window.confirm(`Are you sure you want to delete ${selectedDiagramIds.length} selected diagram(s)?`)) {
      setIsDeleting(true);
      try {
        const ok = await removeBatchDiagrams(selectedSessionId, selectedDiagramIds);
        if (ok) {
          setSelectedDiagramIds([]);
        }
      } finally {
        setIsDeleting(false);
      }
    }
  };

  useEffect(() => {
    if (!selectedSessionId && project?.sessions && project.sessions.length > 0) {
      const sorted = [...project.sessions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSelectedSessionId(sorted[0].id);
    }
  }, [project?.sessions, selectedSessionId, setSelectedSessionId]);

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

  const currentSession = useMemo(() => {
    return project?.sessions?.find((s) => s.id === selectedSessionId);
  }, [project?.sessions, selectedSessionId]);

  const sessionPrefix = useMemo(() => {
    return (currentSession?.name || project?.name || 'Session')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '_');
  }, [currentSession?.name, project?.name]);

  const handleExportSinglePdf = (d: SessionDiagram) => {
    const el = document.getElementById(`diagram-card-${d.id}`);
    const htmlContent = el ? el.innerHTML : `<pre>${d.content}</pre>`;
    const label = CONTENT_TYPE_LABELS[d.content_type] || d.content_type;
    downloadDiagramsAsPdf(
      [{ id: d.id, title: label, htmlContent }],
      `${sessionPrefix}_Diagram_${label}_${d.id.slice(0, 6)}.pdf`
    );
  };

  const handleExportSelectedPdf = () => {
    if (selectedDiagrams.length === 0) return;
    const cards = selectedDiagrams.map((d) => {
      const el = document.getElementById(`diagram-card-${d.id}`);
      const htmlContent = el ? el.innerHTML : `<pre>${d.content}</pre>`;
      const label = CONTENT_TYPE_LABELS[d.content_type] || d.content_type;
      return { id: d.id, title: label, htmlContent };
    });
    downloadDiagramsAsPdf(cards, `${sessionPrefix}_Diagrams.pdf`);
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
    { value: 'all', label: 'All' },
    { value: 'json_table', label: 'Tables', icon: <Table2 size={13} /> },
    { value: 'json_chart', label: 'Charts', icon: <BarChart3 size={13} /> },
    { value: 'mermaid_diagram', label: 'Diagrams', icon: <Workflow size={13} /> },
    { value: 'drawing_graph', label: 'Drawings', icon: <PencilRuler size={13} /> },
  ];

  if (!project) {
    return <ProjectMediaSkeleton />;
  }

  return (
    <div className={styles.transcriptsTabContent}>
      <div className={styles.transcriptsSidebarCard}>
        {/* Apple-Style Unified Filter Bar */}
        <div className={styles.appleFilterBar}>
          <div className={styles.appleFilterControls}>
            <div className={styles.appleFilterScopeSection}>
              <SessionFilterPill
                sessions={project.sessions || []}
                selectedSessionId={selectedSessionId}
                onSelectSession={setSelectedSessionId}
              />
            </div>

            <div className={styles.appleFilterDivider} />

            <div className={styles.appleFilterSegmentedSection}>
              <SegmentedControl
                options={filterOptions}
                value={typeFilter}
                onChange={setTypeFilter}
                size="sm"
              />
            </div>
          </div>

          {selectedSessionId && diagrams.length > 0 && (
            <div className={styles.appleFilterActions}>
              {/* Desktop Selection Controls */}
              <div className={styles.desktopOnlySelectionBar}>
                {selectedDiagramIds.length > 0 ? (
                  <div className={styles.mediaActiveSelectionBar}>
                    <span className={styles.mediaSelectedCountBadge}>
                      {selectedDiagramIds.length}
                      <span className={styles.desktopOnlyText}> Selected</span>
                    </span>

                    <button
                      type="button"
                      className={styles.mediaActionPillBtn}
                      onClick={handleExportSelectedPdf}
                      title="Export Selected Diagrams to PDF"
                    >
                      <FileText size={14} />
                      <span className={styles.desktopOnlyText}>To PDF</span>
                    </button>

                    <button
                      type="button"
                      className={`${styles.mediaActionPillBtn} ${styles.mediaActionDeletePillBtn}`}
                      onClick={handleDeleteBatch}
                      disabled={isDeleting}
                      title="Delete Selected Diagrams"
                    >
                      <Trash2 size={14} />
                      <span className={styles.desktopOnlyText}>Delete</span>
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
                  <button
                    type="button"
                    className={styles.mediaSelectAllPillBtn}
                    onClick={toggleSelectAll}
                    title={isAllSelected ? 'Deselect All' : 'Select All Diagrams'}
                  >
                    {isAllSelected ? <CheckSquare size={14} /> : <Square size={14} />}
                    <span>Select All</span>
                  </button>
                )}
              </div>

              {/* Mobile Filter & Actions Sheet Trigger */}
              {selectedDiagramIds.length > 0 ? (
                <button
                  type="button"
                  className={`${styles.mobileSelectedBadgePill} ${styles.mobileSelectionSheetTrigger}`}
                  onClick={() => setIsMobileFilterSheetOpen(true)}
                  title="Manage Selected Diagrams"
                  aria-label="Manage selected diagrams"
                >
                  <CheckSquare size={14} />
                  <span>{selectedDiagramIds.length} Selected</span>
                  <ChevronDown size={13} />
                </button>
              ) : (
                <button
                  type="button"
                  className={`${styles.mediaSelectAllPillBtn} ${styles.mobileSelectionSheetTrigger}`}
                  onClick={() => setIsMobileFilterSheetOpen(true)}
                  title="Filter and Selection Actions"
                  aria-label="Filter and selection actions"
                >
                  <SlidersHorizontal size={14} />
                  <span>{typeFilter === 'all' ? 'Filters' : filterOptions.find((o) => o.value === typeFilter)?.label || 'Filters'}</span>
                </button>
              )}
            </div>
          )}
        </div>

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

                            <button
                              type="button"
                              className={styles.diagramCardDeleteBtn}
                              onClick={() => handleDeleteSingle(d.id)}
                              disabled={isDeleting}
                              title="Delete this diagram"
                              aria-label="Delete this diagram"
                            >
                              <Trash2 size={13} />
                              <span>Delete</span>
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

      {/* Mobile Unified Filters & Actions Bottom Sheet */}
      {isMobileFilterSheetOpen && (
        <div
          className={styles.filterModalOverlay}
          onClick={() => setIsMobileFilterSheetOpen(false)}
        >
          <div
            className={styles.filterModalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.filterModalHeader}>
              <div>
                <h4>Filters & Actions</h4>
                <p className={styles.filterModalSubtext}>
                  {selectedDiagramIds.length > 0
                    ? `${selectedDiagramIds.length} of ${diagrams.length} diagrams selected`
                    : `${diagrams.length} diagrams in session`}
                </p>
              </div>
              <button
                type="button"
                className={styles.closeModalBtn}
                onClick={() => setIsMobileFilterSheetOpen(false)}
                aria-label="Close filters and actions"
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.filterModalBody}>
              {/* Content Type Filter Section */}
              <h5 className={styles.sheetSectionHeading}>Content Type</h5>
              <div className={styles.sheetTypeGrid}>
                {filterOptions.map((opt) => {
                  const isActive = typeFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`${styles.sheetTypeBtn} ${isActive ? styles.sheetTypeBtnActive : ''}`}
                      onClick={() => setTypeFilter(opt.value)}
                    >
                      <div className={styles.sheetTypeBtnContent}>
                        {opt.icon}
                        <span>{opt.label}</span>
                      </div>
                      {isActive && <Check size={14} />}
                    </button>
                  );
                })}
              </div>

              <div className={styles.sheetDivider} />

              {/* Selection and Batch Actions Section */}
              <h5 className={styles.sheetSectionHeading}>Selection & Actions</h5>
              <div className={styles.mobileActionSheetList}>
                <button
                  type="button"
                  className={styles.mobileActionSheetItem}
                  onClick={() => {
                    toggleSelectAll();
                  }}
                >
                  {isAllSelected ? <Square size={17} /> : <CheckSquare size={17} />}
                  <span>{isAllSelected ? 'Deselect All Diagrams' : 'Select All Diagrams'}</span>
                </button>

                {selectedDiagramIds.length > 0 && (
                  <>
                    <button
                      type="button"
                      className={styles.mobileActionSheetItem}
                      onClick={() => {
                        handleExportSelectedPdf();
                        setIsMobileFilterSheetOpen(false);
                      }}
                    >
                      <FileText size={17} />
                      <span>Export {selectedDiagramIds.length} to PDF</span>
                    </button>

                    <button
                      type="button"
                      className={`${styles.mobileActionSheetItem} ${styles.mobileActionSheetItemDestructive}`}
                      onClick={() => {
                        setIsMobileFilterSheetOpen(false);
                        handleDeleteBatch();
                      }}
                    >
                      <Trash2 size={17} />
                      <span>Delete {selectedDiagramIds.length} Selected</span>
                    </button>

                    <button
                      type="button"
                      className={styles.mobileActionSheetItem}
                      onClick={() => {
                        setSelectedDiagramIds([]);
                        setIsMobileFilterSheetOpen(false);
                      }}
                    >
                      <X size={17} />
                      <span>Clear Selection</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className={styles.filterModalFooter}>
              <button
                type="button"
                className={styles.applyFiltersBtn}
                onClick={() => setIsMobileFilterSheetOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
