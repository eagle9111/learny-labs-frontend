'use client';

import React, { useState, useEffect } from 'react';
import { Atom, Loader2 } from 'lucide-react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { Select } from '@/core/shared/components/Select/Select';
import { useSessionMedia } from '../../hooks/useSessionMedia';
import { SimulationRenderer } from '@/features/classroom/components/SimulationRenderer/SimulationRenderer';
import styles from '../ProjectViews.module.css';

export const ProjectMediaSimulationsView = () => {
  const project = useProjectDetailsStore((s) => s.project);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  
  const {
    simulations,
    isLoadingSimulations,
    isLoadingMoreSimulations,
    hasMoreSimulations,
    simulationTotal,
    simulationPage,
    loadSimulations,
  } = useSessionMedia();

  useEffect(() => {
    if (!selectedSessionId && project?.sessions && project.sessions.length > 0) {
      const sorted = [...project.sessions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSelectedSessionId(sorted[0].id);
    }
  }, [project?.sessions, selectedSessionId]);

  // Load simulations via dedicated /sessions/{id}/media/simulations endpoint
  useEffect(() => {
    if (selectedSessionId) {
      loadSimulations(selectedSessionId, 1, false);
    }
  }, [selectedSessionId, loadSimulations]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (
      scrollHeight - scrollTop <= clientHeight + 150 &&
      hasMoreSimulations &&
      !isLoadingMoreSimulations &&
      !isLoadingSimulations
    ) {
      loadSimulations(selectedSessionId, simulationPage + 1, true);
    }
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

  return (
    <div className={styles.transcriptsTabContent}>
      <div className={styles.transcriptsSidebarCard}>
        {/* Unified Header & Controls Bar */}
        <div className={styles.mediaUnifiedHeader}>
          <div className={styles.mediaHeaderTitleSection}>
            <div className={styles.mediaHeaderIconBadge}>
              <Atom size={18} />
            </div>
            <div className={styles.mediaHeaderMeta}>
              <h3 className={styles.mediaHeaderHeading}>Interactive Simulations</h3>
              <span className={styles.mediaHeaderSubtext}>
                {selectedSessionId && simulations.length > 0
                  ? `${simulationTotal || simulations.length} interactive simulation${
                      (simulationTotal || simulations.length) > 1 ? 's' : ''
                    }`
                  : selectedSessionId
                  ? 'No simulations'
                  : 'Select a session'}
              </span>
            </div>
          </div>

          <div className={styles.mediaHeaderControlsSection}>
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
          </div>
        </div>

        <div className={styles.transcriptsSidebarCardBody}>
          {/* Simulations Content Grid */}
          <div className={styles.mediaContentArea} onScroll={handleScroll}>
            {!selectedSessionId ? (
              <div className={styles.emptyTranscriptState}>
                <p>Select a session to view its interactive simulations.</p>
              </div>
            ) : isLoadingSimulations ? (
              <div className={styles.mediaSimulationsGrid}>
                <div className={styles.mediaSimulationSkeletonCard}>
                  <div className={styles.mediaSimulationSkeletonHeader}>
                    <div className={styles.mediaSimulationSkeletonBadge} />
                  </div>
                  <div className={styles.mediaSimulationSkeletonBody} />
                </div>
                <div className={styles.mediaSimulationSkeletonCard}>
                  <div className={styles.mediaSimulationSkeletonHeader}>
                    <div className={styles.mediaSimulationSkeletonBadge} />
                  </div>
                  <div className={styles.mediaSimulationSkeletonBody} />
                </div>
              </div>
            ) : simulations.length === 0 ? (
              <div className={styles.emptyTranscriptState}>
                <Atom size={32} className={styles.emptyStateIcon} />
                <p>No interactive simulations found for this session.</p>
              </div>
            ) : (
              <>
                <div className={styles.mediaSimulationsGrid}>
                  {simulations.map((d) => (
                    <div
                      key={d.id}
                      className={styles.mediaDiagramCard}
                    >
                      <div className={styles.mediaDiagramHeader}>
                        <div className={styles.mediaDiagramHeaderLeftGroup}>
                          <div className={styles.mediaDiagramBadge}>
                            <Atom size={16} />
                            <span>Simulation</span>
                          </div>
                        </div>

                        <div className={styles.mediaDiagramCardHeaderRight}>
                          <span className={styles.mediaDiagramDate}>
                            {formatDate(d.created_at)}
                          </span>
                        </div>
                      </div>

                      <div
                        id={`sim-card-${d.id}`}
                        className={styles.mediaDiagramBody}
                      >
                        <SimulationRenderer content={d.content} mode="preview" />
                      </div>
                    </div>
                  ))}
                </div>

                {isLoadingMoreSimulations && (
                  <div className={styles.mediaLoadingMoreSpinner}>
                    <Loader2 size={22} className={styles.spinnerIcon} />
                    <span>Loading more simulations...</span>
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
