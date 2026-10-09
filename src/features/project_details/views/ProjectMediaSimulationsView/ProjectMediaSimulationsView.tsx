'use client';

import React, { useEffect } from 'react';
import { Atom, Loader2, Trash2 } from 'lucide-react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { SessionFilterPill } from '../../components/SessionFilterPill/SessionFilterPill';
import { useSessionMedia } from '../../hooks/useSessionMedia';
import { SimulationRenderer } from '@/features/classroom/components/SimulationRenderer/SimulationRenderer';
import { ProjectMediaSkeleton } from '../../components/skeletons/ProjectMediaSkeleton/ProjectMediaSkeleton';
import styles from '../ProjectViews.module.css';

export const ProjectMediaSimulationsView = () => {
  const project = useProjectDetailsStore((s) => s.project);
  const selectedSessionId = useProjectDetailsStore((s) => s.selectedMediaSessionId);
  const setSelectedSessionId = useProjectDetailsStore((s) => s.setSelectedMediaSessionId);
  
  const {
    simulations,
    isLoadingSimulations,
    isLoadingMoreSimulations,
    hasMoreSimulations,
    simulationPage,
    loadSimulations,
    removeSimulation,
  } = useSessionMedia();

  useEffect(() => {
    if (!selectedSessionId && project?.sessions && project.sessions.length > 0) {
      const sorted = [...project.sessions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSelectedSessionId(sorted[0].id);
    }
  }, [project?.sessions, selectedSessionId, setSelectedSessionId]);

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
                      id={`sim-card-${d.id}`}
                      className={styles.mediaSimulationItemWrapper}
                    >
                      <div className={styles.simulationMetaBar}>
                        {selectedSessionId && (
                          <button
                            type="button"
                            className={styles.simulationDeleteBtn}
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this simulation?')) {
                                removeSimulation(selectedSessionId, d.id);
                              }
                            }}
                            title="Delete simulation"
                            aria-label="Delete simulation"
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                      <SimulationRenderer content={d.content} mode="preview" itemId={d.id} tutorEnabled={false} />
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
