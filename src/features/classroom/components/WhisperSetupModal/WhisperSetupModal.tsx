'use client';

import React, { useEffect, useRef } from 'react';
import { X, Sparkles, CheckCircle2, AlertCircle, ArrowRight, Loader2, HardDrive } from 'lucide-react';
import { WhisperModelStatus, whisperSTTService } from '../../services/stt/whisper_stt.service';
import styles from './WhisperSetupModal.module.css';

export interface WhisperSetupModalProps {
  isOpen: boolean;
  status: WhisperModelStatus;
  progress: number;
  currentFile?: string;
  errorMessage: string | null;
  onStartDownload: () => void;
  onEnterClassroom: () => void;
  onClose?: () => void;
  onSkipToWebSpeech?: () => void;
}

export const WhisperSetupModal: React.FC<WhisperSetupModalProps> = ({
  isOpen,
  status,
  progress,
  errorMessage,
  onStartDownload,
  onEnterClassroom,
  onClose,
  onSkipToWebSpeech,
}) => {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = React.useState(false);

  useEffect(() => {
    if (progressBarRef.current) {
      progressBarRef.current.style.width = `${Math.max(4, Math.min(100, progress))}%`;
    }
  }, [progress]);

  if (!isOpen) return null;

  const isReady = status === WhisperModelStatus.READY;
  const isDownloading = status === WhisperModelStatus.DOWNLOADING;
  const isError = status === WhisperModelStatus.ERROR;
  const displayPercent = Math.round(progress);

  const handleCloseClick = () => {
    if (isDownloading) {
      setShowCancelConfirm(true);
    } else {
      onClose?.();
    }
  };

  const handleConfirmCancel = () => {
    setShowCancelConfirm(false);
    whisperSTTService.terminate();
    onClose?.();
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={styles.modalCard}>
        {/* Top-Right X Close Button */}
        {onClose && (
          <button
            className={styles.closeBtn}
            onClick={handleCloseClick}
            aria-label="Close"
            type="button"
          >
            <X size={18} />
          </button>
        )}

        {/* Confirmation Step if User Cancels During Download */}
        {showCancelConfirm ? (
          <div className={styles.confirmContainer}>
            <div className={styles.iconWrapperWarning}>
              <AlertCircle size={30} />
            </div>
            <h2 className={styles.title}>Cancel Voice Download?</h2>
            <p className={styles.description}>
              Download is in progress. If you cancel, the voice engine will not be installed on your device.
            </p>
            <div className={styles.confirmBtnRow}>
              <button
                className={styles.secondaryBtn}
                onClick={() => setShowCancelConfirm(false)}
                type="button"
              >
                Continue Download
              </button>
              <button
                className={styles.dangerBtn}
                onClick={handleConfirmCancel}
                type="button"
              >
                Cancel Download
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Status Icon */}
            {isReady ? (
              <div className={styles.iconWrapperReady}>
                <CheckCircle2 size={30} />
              </div>
            ) : (
              <div className={styles.iconWrapper}>
                <Sparkles size={26} />
              </div>
            )}

            {/* Header Titles */}
            <h2 className={styles.title}>
              {isReady
                ? 'Voice Engine Ready!'
                : isError
                ? 'Download Incomplete'
                : isDownloading
                ? 'Downloading Voice Engine'
                : 'Download Voice Engine'}
            </h2>

            <p className={styles.description}>
              {isReady
                ? 'Speech recognition is fully installed and ready for your live tutoring session.'
                : isError
                ? 'An error occurred while downloading the model. Please retry or continue with standard audio.'
                : isDownloading
                ? 'Downloading and setting up local speech recognition on your device...'
                : 'Learny Labs runs speech recognition directly on your device for instant, private voice tutoring. A one-time download is required.'}
            </p>

            {/* Download Size & Storage Information Badges */}
            {!isReady && !isDownloading && (
              <div className={styles.infoRow}>
                <span className={styles.infoBadge}>
                  <HardDrive size={13} />
                  Download Size: ~39 MB
                </span>
                <span className={styles.infoBadge}>
                  <Sparkles size={13} />
                  Saved locally on device
                </span>
              </div>
            )}

            {/* Progress Bar (While Downloading) */}
            {isDownloading && (
              <div className={styles.progressSection}>
                <div className={styles.progressHeader}>
                  <span className={styles.progressLabel}>Downloading speech model...</span>
                  <span className={styles.progressPercent}>{displayPercent}%</span>
                </div>
                <div className={styles.progressBarTrack}>
                  <div ref={progressBarRef} className={styles.progressBarFill} />
                </div>
              </div>
            )}

            {/* Error Notice */}
            {isError && errorMessage && (
              <div className={styles.errorNotice}>
                <AlertCircle size={16} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Action Button */}
            {isReady ? (
              <button
                className={styles.enterBtn}
                onClick={onEnterClassroom}
                type="button"
              >
                <span>Enter Session</span>
                <ArrowRight size={18} />
              </button>
            ) : (
              <button
                className={styles.actionBtn}
                onClick={onStartDownload}
                disabled={isDownloading}
                type="button"
              >
                {isDownloading ? (
                  <>
                    <Loader2 size={18} className={styles.spinner} />
                    <span>Downloading ({displayPercent}%)...</span>
                  </>
                ) : isError ? (
                  <span>Retry Download</span>
                ) : (
                  <span>Download Voice Engine</span>
                )}
              </button>
            )}

            {/* Fallback Option Under Button */}
            {onSkipToWebSpeech && !isReady && !isDownloading && (
              <button
                className={styles.fallbackLink}
                onClick={onSkipToWebSpeech}
                type="button"
              >
                Enter without high quality speech to text
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
