import React, { useRef, useState, ChangeEvent, DragEvent } from 'react';
import { UploadCloud, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import styles from './ImageUploader.module.css';

interface ImageUploaderProps {
  onImageSelected: (file: File | null) => void;
  currentImage?: string;
  selectedFileName?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageSelected,
  currentImage,
  selectedFileName,
}) => {
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(selectedFileName || null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const preview = currentImage || localPreview || null;

  const validateAndProcessFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, SVG, WebP)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be under 5MB');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setLocalPreview(base64);
      onImageSelected(file);
    };
    reader.readAsDataURL(file);
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndProcessFile(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndProcessFile(file);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLocalPreview(null);
    setFileName(null);
    setError(null);
    onImageSelected(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className={`${styles.uploaderContainer} ${isDragging ? styles.dragging : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className={styles.rowLayout}>
        {/* 1:1 Aspect Ratio Square Dropzone / Avatar */}
        <div
          className={`${styles.squareDropzone} ${preview ? styles.hasPreview : ''}`}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          title={preview ? 'Click to change logo' : 'Click or drop logo here'}
        >
          {preview ? (
            <div className={styles.previewWrapper}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Organization Logo" className={styles.previewImage} />
              <div className={styles.previewOverlay}>
                <RefreshCw size={15} className={styles.overlayIcon} />
              </div>
            </div>
          ) : (
            <div className={styles.emptySquare}>
              <UploadCloud size={22} className={styles.uploadIcon} />
              <span className={styles.squareRatioBadge}>1:1</span>
            </div>
          )}
        </div>

        {/* Information & Action Buttons */}
        <div className={styles.detailsColumn}>
          <div className={styles.detailsHeader}>
            <span className={styles.detailsTitle} title={fileName || 'Institution Logo'}>
              {preview ? (fileName || 'Organization Logo') : 'Upload Institution Logo'}
            </span>
            <span className={styles.detailsSubtitle}>
              PNG, JPG, SVG, WebP &bull; Max 5MB
            </span>
          </div>

          <div className={styles.actionButtonsRow}>
            <button
              type="button"
              className={styles.chooseFileBtn}
              onClick={() => fileInputRef.current?.click()}
            >
              {preview ? (
                <>
                  <RefreshCw size={12} />
                  <span>Change</span>
                </>
              ) : (
                <>
                  <UploadCloud size={12} />
                  <span>Choose Image</span>
                </>
              )}
            </button>

            {preview && (
              <button
                type="button"
                className={styles.removeBtn}
                onClick={handleRemove}
                title="Remove selected logo"
              >
                <Trash2 size={12} />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <input
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        className={styles.fileInput}
        ref={fileInputRef}
        onChange={onFileChange}
      />

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={13} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
