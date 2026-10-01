'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Image as ImageIcon, Download, FileText, Trash2, CheckSquare, Square, X, Eye, Check, Loader2, ChevronDown, SlidersHorizontal, Calendar } from 'lucide-react';
import { useProjectDetailsStore } from '../../store/projectDetailsStore';
import { useSessionMedia } from '../../hooks/useSessionMedia';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { downloadSingleImage, downloadMultipleImages, downloadImagesAsPdf } from '@/core/utils/imageToPdf';
import { SessionImage } from '@/core/interfaces/session.interface';
import { SessionFilterPill } from '../../components/SessionFilterPill/SessionFilterPill';
import { ProjectMediaSkeleton } from '../../components/skeletons/ProjectMediaSkeleton/ProjectMediaSkeleton';
import styles from '../ProjectViews.module.css';

export const ProjectMediaImagesView = () => {
  const project = useProjectDetailsStore((s) => s.project);
  const selectedSessionId = useProjectDetailsStore((s) => s.selectedMediaSessionId);
  const setSelectedSessionId = useProjectDetailsStore((s) => s.setSelectedMediaSessionId);
  const [selectedImageIds, setSelectedImageIds] = useState<string[]>([]);
  const [lightboxImage, setLightboxImage] = useState<SessionImage | null>(null);
  const [isMobileSelectionSheetOpen, setIsMobileSelectionSheetOpen] = useState(false);
  
  const confirm = useConfirmDialogStore((state) => state.confirm);
  const {
    images,
    isLoadingImages,
    isLoadingMoreImages,
    hasMoreImages,
    imageTotal,
    imagePage,
    loadImages,
    removeImage,
    removeBatchImages,
  } = useSessionMedia();

  useEffect(() => {
    if (!selectedSessionId && project?.sessions && project.sessions.length > 0) {
      const sorted = [...project.sessions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSelectedSessionId(sorted[0].id);
    }
  }, [project?.sessions, selectedSessionId, setSelectedSessionId]);

  useEffect(() => {
    if (selectedSessionId) {
      loadImages(selectedSessionId, 1, false);
      setSelectedImageIds([]);
    }
  }, [selectedSessionId, loadImages]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (
      scrollHeight - scrollTop <= clientHeight + 150 &&
      hasMoreImages &&
      !isLoadingMoreImages &&
      !isLoadingImages
    ) {
      loadImages(selectedSessionId, imagePage + 1, true);
    }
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

  const selectedImages = useMemo(() => {
    return images.filter((img) => selectedImageIds.includes(img.id));
  }, [images, selectedImageIds]);

  const isAllSelected = useMemo(() => {
    return images.length > 0 && selectedImageIds.length === images.length;
  }, [images, selectedImageIds]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedImageIds([]);
    } else {
      setSelectedImageIds(images.map((img) => img.id));
    }
  };

  const toggleSelectImage = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedImageIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleDeleteSingle = async (img: SessionImage, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await confirm({
      title: 'Delete Image',
      message: `Are you sure you want to delete "${img.title}"?`,
      confirmText: 'Delete',
      isDestructive: true,
      action: async () => {
        const success = await removeImage(selectedSessionId, img.id);
        if (success) {
          setSelectedImageIds((prev) => prev.filter((id) => id !== img.id));
          if (lightboxImage?.id === img.id) {
            setLightboxImage(null);
          }
        }
      },
    });
  };

  const handleDeleteBatch = async () => {
    if (selectedImageIds.length === 0) return;
    await confirm({
      title: 'Delete Selected Images',
      message: `Are you sure you want to delete ${selectedImageIds.length} selected image(s)?`,
      confirmText: 'Delete All',
      isDestructive: true,
      action: async () => {
        const success = await removeBatchImages(selectedSessionId, selectedImageIds);
        if (success) {
          setSelectedImageIds([]);
          if (lightboxImage && selectedImageIds.includes(lightboxImage.id)) {
            setLightboxImage(null);
          }
        }
      },
    });
  };

  const handleDownloadSingle = (img: SessionImage, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    downloadSingleImage(img.image_url, img.title);
  };

  const handleDownloadSelected = () => {
    if (selectedImages.length === 0) return;
    downloadMultipleImages(selectedImages);
  };

  const handlePdfSingle = (img: SessionImage, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const cleanImgTitle = img.title.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_');
    downloadImagesAsPdf([img], `${sessionPrefix}_${cleanImgTitle || 'Image'}.pdf`);
  };

  const handlePdfSelected = () => {
    if (selectedImages.length === 0) return;
    downloadImagesAsPdf(selectedImages, `${sessionPrefix}_Images.pdf`);
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return '';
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

          {selectedSessionId && images.length > 0 && (
            <div className={styles.appleFilterActions}>
              {/* Desktop Selection Controls */}
              <div className={styles.desktopOnlySelectionBar}>
                {selectedImageIds.length > 0 ? (
                  <div className={styles.mediaActiveSelectionBar}>
                    <span className={styles.mediaSelectedCountBadge}>
                      {selectedImageIds.length}
                      <span className={styles.desktopOnlyText}> Selected</span>
                    </span>

                    <button
                      type="button"
                      className={styles.mediaActionPillBtn}
                      onClick={handleDownloadSelected}
                      title="Save Selected Images"
                    >
                      <Download size={14} />
                      <span className={styles.desktopOnlyText}>Save</span>
                    </button>

                    <button
                      type="button"
                      className={styles.mediaActionPillBtn}
                      onClick={handlePdfSelected}
                      title="Export Selected to PDF"
                    >
                      <FileText size={14} />
                      <span className={styles.desktopOnlyText}>To PDF</span>
                    </button>

                    <button
                      type="button"
                      className={`${styles.mediaActionPillBtn} ${styles.mediaActionDeletePillBtn}`}
                      onClick={handleDeleteBatch}
                      title="Delete Selected Images"
                    >
                      <Trash2 size={14} />
                      <span className={styles.desktopOnlyText}>Delete</span>
                    </button>

                    <button
                      type="button"
                      className={styles.mediaCancelSelectionBtn}
                      onClick={() => setSelectedImageIds([])}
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
                    title={isAllSelected ? 'Deselect All' : 'Select All Images'}
                  >
                    {isAllSelected ? <CheckSquare size={14} /> : <Square size={14} />}
                    <span>Select All</span>
                  </button>
                )}
              </div>

              {/* Mobile Selection Action Sheet Trigger */}
              {selectedImageIds.length > 0 ? (
                <button
                  type="button"
                  className={`${styles.mobileSelectedBadgePill} ${styles.mobileSelectionSheetTrigger}`}
                  onClick={() => setIsMobileSelectionSheetOpen(true)}
                  title="Manage Selected Images"
                  aria-label="Manage selected images"
                >
                  <CheckSquare size={14} />
                  <span>{selectedImageIds.length} Selected</span>
                  <ChevronDown size={13} />
                </button>
              ) : (
                <button
                  type="button"
                  className={`${styles.mediaSelectAllPillBtn} ${styles.mobileSelectionSheetTrigger}`}
                  onClick={() => setIsMobileSelectionSheetOpen(true)}
                  title="Selection Actions"
                  aria-label="Selection actions"
                >
                  <Square size={14} />
                  <span>Select</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className={styles.transcriptsSidebarCardBody}>

          {/* Image Gallery */}
          <div className={styles.mediaContentArea} onScroll={handleScroll}>
            {!selectedSessionId ? (
              <div className={styles.emptyTranscriptState}>
                <p>Select a session to view its images.</p>
              </div>
            ) : isLoadingImages ? (
              <div className={styles.mediaImageSkeletonGrid}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className={styles.mediaImageSkeletonCard}>
                    <div className={styles.mediaImageSkeletonThumb} />
                    <div className={styles.mediaImageSkeletonFooter}>
                      <div className={styles.mediaImageSkeletonTitle} />
                      <div className={styles.mediaImageSkeletonMeta} />
                    </div>
                  </div>
                ))}
              </div>
            ) : images.length === 0 ? (
              <div className={styles.emptyTranscriptState}>
                <ImageIcon size={32} className={styles.emptyStateIcon} />
                <p>No images found for this session.</p>
              </div>
            ) : (
              <>
                <div className={styles.mediaImageGrid}>
                  {images.map((img) => {
                    const isSelected = selectedImageIds.includes(img.id);
                    return (
                      <div
                        key={img.id}
                        className={`${styles.mediaImageCard} ${
                          isSelected ? styles.mediaImageCardSelected : ''
                        }`}
                        onClick={() => setLightboxImage(img)}
                      >
                        <div className={styles.mediaImageWrapper}>
                          {/* Checkbox badge */}
                          <div
                            className={`${styles.cardCheckboxBadge} ${
                              isSelected ? styles.cardCheckboxSelected : ''
                            }`}
                            onClick={(e) => toggleSelectImage(img.id, e)}
                            title={isSelected ? 'Deselect image' : 'Select image'}
                          >
                            {isSelected ? <Check size={14} /> : null}
                          </div>

                          <img
                            src={img.image_url}
                            alt={img.title}
                            className={styles.mediaImage}
                            loading="lazy"
                          />

                          {/* Card Hover Action Bar */}
                          <div className={styles.cardHoverOverlay}>
                            <button
                              type="button"
                              className={styles.cardHoverBtn}
                              onClick={(e) => {
                                e.stopPropagation();
                                setLightboxImage(img);
                              }}
                              title="Preview image"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              type="button"
                              className={styles.cardHoverBtn}
                              onClick={(e) => handleDownloadSingle(img, e)}
                              title="Save / Download Image"
                            >
                              <Download size={16} />
                            </button>

                            <button
                              type="button"
                              className={styles.cardHoverBtn}
                              onClick={(e) => handlePdfSingle(img, e)}
                              title="Turn into PDF"
                            >
                              <FileText size={16} />
                            </button>

                            <button
                              type="button"
                              className={`${styles.cardHoverBtn} ${styles.cardHoverDeleteBtn}`}
                              onClick={(e) => handleDeleteSingle(img, e)}
                              title="Delete Image"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>

                        <div className={styles.mediaImageInfo}>
                          <span className={styles.mediaImageTitle}>{img.title}</span>
                          <span className={styles.mediaImageDate}>
                            {formatDate(img.created_at)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {isLoadingMoreImages && (
                  <div className={styles.mediaLoadingMoreSpinner}>
                    <Loader2 size={22} className={styles.spinnerIcon} />
                    <span>Loading more images...</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Modal with Full Action Bar */}
      {lightboxImage && (
        <>
          <div className={styles.lightboxOverlay} onClick={() => setLightboxImage(null)} />
          <div className={styles.lightboxContent}>
            <div className={styles.lightboxHeader}>
              <span className={styles.lightboxTitle}>{lightboxImage.title}</span>
              <div className={styles.lightboxActions}>
                <button
                  type="button"
                  className={styles.lightboxBtn}
                  onClick={() => downloadSingleImage(lightboxImage.image_url, lightboxImage.title)}
                  title="Save / Download Image"
                >
                  <Download size={18} />
                  <span>Save</span>
                </button>

                <button
                  type="button"
                  className={styles.lightboxBtn}
                  onClick={() => {
                    const cleanImgTitle = lightboxImage.title.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_');
                    downloadImagesAsPdf([lightboxImage], `${sessionPrefix}_${cleanImgTitle || 'Image'}.pdf`);
                  }}
                  title="Turn into PDF"
                >
                  <FileText size={18} />
                  <span>To PDF</span>
                </button>

                <button
                  type="button"
                  className={`${styles.lightboxBtn} ${styles.lightboxDeleteBtn}`}
                  onClick={() => handleDeleteSingle(lightboxImage)}
                  title="Delete Image"
                >
                  <Trash2 size={18} />
                  <span>Delete</span>
                </button>

                <button
                  type="button"
                  className={styles.lightboxClose}
                  onClick={() => setLightboxImage(null)}
                  aria-label="Close lightbox"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className={styles.lightboxImageContainer}>
              <img
                src={lightboxImage.image_url}
                alt={lightboxImage.title}
                className={styles.lightboxImage}
              />
            </div>
          </div>
        </>
      )}

      {/* Mobile Selection Action Bottom Sheet */}
      {isMobileSelectionSheetOpen && (
        <div
          className={styles.filterModalOverlay}
          onClick={() => setIsMobileSelectionSheetOpen(false)}
        >
          <div
            className={styles.filterModalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.filterModalHeader}>
              <div>
                <h4>Image Actions</h4>
                <p className={styles.filterModalSubtext}>
                  {selectedImageIds.length > 0
                    ? `${selectedImageIds.length} of ${images.length} images selected`
                    : `${images.length} images in session`}
                </p>
              </div>
              <button
                type="button"
                className={styles.closeModalBtn}
                onClick={() => setIsMobileSelectionSheetOpen(false)}
                aria-label="Close image actions"
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.filterModalBody}>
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
                  <span>{isAllSelected ? 'Deselect All Images' : 'Select All Images'}</span>
                </button>

                {selectedImageIds.length > 0 && (
                  <>
                    <button
                      type="button"
                      className={styles.mobileActionSheetItem}
                      onClick={() => {
                        handleDownloadSelected();
                        setIsMobileSelectionSheetOpen(false);
                      }}
                    >
                      <Download size={17} />
                      <span>Save {selectedImageIds.length} {selectedImageIds.length === 1 ? 'Image' : 'Images'}</span>
                    </button>

                    <button
                      type="button"
                      className={styles.mobileActionSheetItem}
                      onClick={() => {
                        handlePdfSelected();
                        setIsMobileSelectionSheetOpen(false);
                      }}
                    >
                      <FileText size={17} />
                      <span>Export {selectedImageIds.length} to PDF</span>
                    </button>

                    <button
                      type="button"
                      className={`${styles.mobileActionSheetItem} ${styles.mobileActionSheetItemDestructive}`}
                      onClick={() => {
                        setIsMobileSelectionSheetOpen(false);
                        handleDeleteBatch();
                      }}
                    >
                      <Trash2 size={17} />
                      <span>Delete {selectedImageIds.length} {selectedImageIds.length === 1 ? 'Image' : 'Images'}</span>
                    </button>

                    <button
                      type="button"
                      className={styles.mobileActionSheetItem}
                      onClick={() => {
                        setSelectedImageIds([]);
                        setIsMobileSelectionSheetOpen(false);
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
                onClick={() => setIsMobileSelectionSheetOpen(false)}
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
