'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Files, User, SlidersHorizontal, X, Download, ChevronRight, ChevronLeft, FileText, FileCode, FileType } from 'lucide-react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { Select } from '@/core/shared/components/Select/Select';
import { TranscriptFilters } from '@/core/shared/components/TranscriptFilters/TranscriptFilters';
import { ExportButton } from '@/core/shared/components/ExportButton/ExportButton';
import { Pagination } from '@/core/shared/components/Pagination/Pagination';
import { useTranscriptFilters } from '../../hooks/useTranscriptFilters';
import { TranscriptSenderFilter, TranscriptTimeFilter, TranscriptTimeSort } from '@/core/interfaces/session.interface';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { parseBoardAndCleanText } from '@/features/classroom/utils/board_parser';
import appLogo from '@/assets/logo/learny_labs_icon.png';
import { ProjectTranscriptsSkeleton } from '../../components/skeletons/ProjectTranscriptsSkeleton/ProjectTranscriptsSkeleton';
import styles from '../ProjectViews.module.css';

const isSystemPrompt = (text: string): boolean => {
  const t = (text || '').trim();
  return (
    t.startsWith('[SESSION_') ||
    t.startsWith('[SYSTEM_') ||
    t.startsWith('[SYSTEM:') ||
    t.startsWith('[System:') ||
    t.startsWith('*[System:') ||
    t.startsWith('[IDLE_PING') ||
    t.startsWith('[USER_INTERRUPT') ||
    (t.startsWith('[') && t.endsWith(']'))
  );
};

export const ProjectTranscriptsView = () => {
  const project = useProjectDetailsStore(s => s.project);
  const selectedTranscriptSessionId = useProjectDetailsStore(s => s.selectedTranscriptSessionId);
  const setSelectedTranscriptSessionId = useProjectDetailsStore(s => s.setSelectedTranscriptSessionId);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isMobileExportOpen, setIsMobileExportOpen] = useState(false);
  const [exportStep, setExportStep] = useState<'root' | 'filtered' | 'all'>('root');

  useEffect(() => {
    if (!selectedTranscriptSessionId && project?.sessions && project.sessions.length > 0) {
      const sorted = [...project.sessions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSelectedTranscriptSessionId(sorted[0].id);
    }
  }, [project?.sessions, selectedTranscriptSessionId, setSelectedTranscriptSessionId]);

  const {
    senderFilter,
    setSenderFilter,
    timeFilter,
    setTimeFilter,
    timeSort,
    setTimeSort,
    currentPage,
    setCurrentPage,
    totalPages,
    transcripts,
    isLoading,
    hasTranscripts,
    handleExport,
    handleExportAll,
  } = useTranscriptFilters({
    sessionId: selectedTranscriptSessionId,
    sessions: project?.sessions || [],
  });

  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const isAnyFilterActive = 
    senderFilter !== TranscriptSenderFilter.BOTH ||
    timeFilter !== TranscriptTimeFilter.ALL_TIME ||
    timeSort !== TranscriptTimeSort.OLDEST;

  const handleMobileExportFormat = (type: 'filtered' | 'all', format: 'txt' | 'json' | 'md' | 'pdf') => {
    if (type === 'filtered') {
      handleExport(format);
    } else {
      handleExportAll(format);
    }
    setIsMobileExportOpen(false);
    setExportStep('root');
  };

  const openMobileExport = () => {
    setExportStep('root');
    setIsMobileExportOpen(true);
  };

  const closeMobileExport = () => {
    setIsMobileExportOpen(false);
    setExportStep('root');
  };

  if (!project) {
    return <ProjectTranscriptsSkeleton />;
  }

  return (
    <div className={styles.transcriptsTabContent}>
      <div className={styles.transcriptsSidebarCard}>
        {/* Unified Header & Controls Bar */}
        <div className={styles.mediaUnifiedHeader}>
          <div className={styles.mediaHeaderTitleSection}>
            <div className={styles.mediaHeaderIconBadge}>
              <Files size={18} />
            </div>
            <div className={styles.mediaHeaderMeta}>
              <h3 className={styles.mediaHeaderHeading}>Transcript Logs</h3>
              <span className={styles.mediaHeaderSubtext}>
                {selectedTranscriptSessionId && hasTranscripts
                  ? 'Conversation history & dialogue logs'
                  : selectedTranscriptSessionId
                  ? 'No transcript records'
                  : 'Select a session'}
              </span>
            </div>
          </div>

          <div className={styles.mediaHeaderControlsSection}>
            <div className={styles.mediaSessionSelectWrapper}>
              <Select
                options={[{ value: '', label: 'Select session...' }, ...(project?.sessions || []).map(s => ({ value: s.id, label: s.name }))]}
                value={selectedTranscriptSessionId}
                onChange={(e) => setSelectedTranscriptSessionId(e.target.value)}
                searchable={false}
                variant="sm"
              />
            </div>
            
            {selectedTranscriptSessionId && (
              <>
                {/* Desktop-only Inline Filters */}
                <div className={styles.desktopFiltersContainer}>
                  <TranscriptFilters
                    senderFilter={senderFilter}
                    onSenderFilterChange={setSenderFilter}
                    timeFilter={timeFilter}
                    onTimeFilterChange={setTimeFilter}
                    timeSort={timeSort}
                    onTimeSortChange={setTimeSort}
                    disabled={isLoading}
                    variant="sm"
                  />
                </div>
                
                {/* Actions Toolbar */}
                <div className={styles.toolbarActions}>
                  {/* Filter button — mobile only */}
                  <button
                    className={`${styles.mobileFilterBtn} ${isAnyFilterActive ? styles.mobileFilterBtnActive : ''}`}
                    onClick={() => setIsMobileFilterOpen(true)}
                    aria-label="Filter transcripts"
                  >
                    <SlidersHorizontal size={16} />
                    <span>Filter</span>
                  </button>

                  {/* Desktop export button */}
                  <div className={styles.desktopExportBtn}>
                    <ExportButton
                      onExport={handleExport}
                      onExportAll={handleExportAll}
                      disabled={isLoading || transcripts.length === 0}
                    />
                  </div>

                  {/* Mobile export button */}
                  <button
                    className={styles.mobileExportBtn}
                    onClick={openMobileExport}
                    disabled={isLoading || transcripts.length === 0}
                    aria-label="Export chat"
                  >
                    <Download size={16} />
                    <span>Export</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className={styles.transcriptsSidebarCardBody}>
          
          {/* Chat Viewer Area */}
          <div className={styles.transcriptViewer}>
            {!selectedTranscriptSessionId ? (
              <div className={styles.emptyTranscriptState}>
                <p>Select a session to view its chat transcript.</p>
              </div>
            ) : isLoading ? (
              <div className={styles.shimmerContainer}>
                <div className={`${styles.shimmerBubble} ${styles.shimmerLeft}`} />
                <div className={`${styles.shimmerBubble} ${styles.shimmerRight}`} />
                <div className={`${styles.shimmerBubble} ${styles.shimmerLeft}`} />
              </div>
            ) : !hasTranscripts ? (
              <div className={styles.emptyTranscriptState}>
                <p>No messages matching filters found.</p>
              </div>
            ) : (
              <div className={styles.transcriptMessagesList}>
                {transcripts
                  .filter((t) => !isSystemPrompt(t.text))
                  .map((t) => {
                    const cleanText = parseBoardAndCleanText(t.text).cleanText || t.text;
                    return (
                      <div key={t.id} className={`${styles.transcriptBubble} ${t.sender === 'user' ? styles.bubbleUser : styles.bubbleAi}`}>
                        <div className={`${styles.bubbleHeader} ${t.sender === 'user' ? styles.bubbleHeaderUser : styles.bubbleHeaderAi}`}>
                          {t.sender === 'user' ? (
                            <>
                              <User size={12} />
                              <span>You</span>
                            </>
                          ) : (
                            <>
                              <Image
                                src={appLogo}
                                alt="Learny Labs Tutor"
                                width={13}
                                height={13}
                                className={styles.tutorLogoIcon}
                              />
                              <span>Tutor</span>
                            </>
                          )}
                          <span className={styles.bubbleTime}>{formatTime(t.created_at)}</span>
                        </div>
                        <div className={styles.bubbleText}>
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {cleanText}
                          </ReactMarkdown>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {selectedTranscriptSessionId && !isLoading && totalPages > 1 && (
            <div className={styles.paginationRow}>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Slide-Up Modal */}
      {isMobileFilterOpen && (
        <>
          <div className={styles.filterModalOverlay} onClick={() => setIsMobileFilterOpen(false)} />
          <div className={styles.filterModalContent}>
            <div className={styles.filterModalHeader}>
              <h4>Filter & Sort</h4>
              <button className={styles.closeModalBtn} onClick={() => setIsMobileFilterOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className={styles.filterModalBody}>
              <TranscriptFilters
                senderFilter={senderFilter}
                onSenderFilterChange={setSenderFilter}
                timeFilter={timeFilter}
                onTimeFilterChange={setTimeFilter}
                timeSort={timeSort}
                onTimeSortChange={setTimeSort}
                disabled={isLoading}
              />
            </div>
            <div className={styles.filterModalFooter}>
              <button className={styles.applyFiltersBtn} onClick={() => setIsMobileFilterOpen(false)}>
                Apply Filters
              </button>
            </div>
          </div>
        </>
      )}

      {/* Mobile Export Slide-Up Modal */}
      {isMobileExportOpen && (
        <>
          <div className={styles.filterModalOverlay} onClick={closeMobileExport} />
          <div className={styles.filterModalContent}>
            <div className={styles.filterModalHeader}>
              {exportStep !== 'root' ? (
                <button className={styles.exportModalBackBtn} onClick={() => setExportStep('root')}>
                  <ChevronLeft size={18} />
                  <span>Back</span>
                </button>
              ) : (
                <h4>Export Chat</h4>
              )}
              <button className={styles.closeModalBtn} onClick={closeMobileExport}>
                <X size={20} />
              </button>
            </div>

            {exportStep === 'root' && (
              <div className={styles.exportModalList}>
                <button className={styles.exportModalItem} onClick={() => setExportStep('filtered')}>
                  <div className={styles.exportModalItemContent}>
                    <span className={styles.exportModalItemTitle}>Export Filtered View</span>
                    <span className={styles.exportModalItemSub}>Current page & filters applied</span>
                  </div>
                  <ChevronRight size={18} className={styles.exportModalArrow} />
                </button>
                <button className={styles.exportModalItem} onClick={() => setExportStep('all')}>
                  <div className={styles.exportModalItemContent}>
                    <span className={styles.exportModalItemTitle}>Export Entire Chat</span>
                    <span className={styles.exportModalItemSub}>All messages in this session</span>
                  </div>
                  <ChevronRight size={18} className={styles.exportModalArrow} />
                </button>
              </div>
            )}

            {(exportStep === 'filtered' || exportStep === 'all') && (
              <div className={styles.exportModalList}>
                <p className={styles.exportFormatLabel}>Choose format</p>
                <button className={styles.exportModalItem} onClick={() => handleMobileExportFormat(exportStep, 'pdf')}>
                  <FileText size={20} className={styles.exportFormatIcon} />
                  <div className={styles.exportModalItemContent}>
                    <span className={styles.exportModalItemTitle}>PDF Document</span>
                    <span className={styles.exportModalItemSub}>.pdf : formatted printable document</span>
                  </div>
                </button>
                <button className={styles.exportModalItem} onClick={() => handleMobileExportFormat(exportStep, 'txt')}>
                  <FileText size={20} className={styles.exportFormatIcon} />
                  <div className={styles.exportModalItemContent}>
                    <span className={styles.exportModalItemTitle}>Text File</span>
                    <span className={styles.exportModalItemSub}>.txt : plain readable text</span>
                  </div>
                </button>
                <button className={styles.exportModalItem} onClick={() => handleMobileExportFormat(exportStep, 'md')}>
                  <FileType size={20} className={styles.exportFormatIcon} />
                  <div className={styles.exportModalItemContent}>
                    <span className={styles.exportModalItemTitle}>Markdown</span>
                    <span className={styles.exportModalItemSub}>.md : formatted document</span>
                  </div>
                </button>
                <button className={styles.exportModalItem} onClick={() => handleMobileExportFormat(exportStep, 'json')}>
                  <FileCode size={20} className={styles.exportFormatIcon} />
                  <div className={styles.exportModalItemContent}>
                    <span className={styles.exportModalItemTitle}>JSON</span>
                    <span className={styles.exportModalItemSub}>.json : structured data</span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
