import React, { useRef, useState, ChangeEvent, DragEvent } from 'react';
import { UploadCloud, X, AlertCircle } from 'lucide-react';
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
    <div className={styles.container}>
      {preview ? (
        /* Minimalist Compact Preview */
        <div className={styles.previewCard}>
          <div
            className={styles.previewAvatarFrame}
            onClick={() => fileInputRef.current?.click()}
            title="Click to replace logo"
            role="button"
            tabIndex={0}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Organization Logo" className={styles.previewImg} />
          </div>

          <div className={styles.previewMeta}>
            <span className={styles.fileName} title={fileName || 'Institution Logo'}>
              {fileName || 'Institution Logo'}
            </span>
          </div>

          <button
            type="button"
            className={styles.removeBtn}
            onClick={handleRemove}
            aria-label="Remove logo"
            title="Remove logo"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        /* Minimal Compact Dotted Dropzone */
        <div
          className={`${styles.dropzone} ${isDragging ? styles.dragging : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
        >
          <UploadCloud size={16} strokeWidth={2} className={styles.uploadIcon} />
          <span className={styles.dropzoneText}>
            <span className={styles.actionHighlight}>Upload logo</span> (PNG, JPG, max 5MB)
          </span>
        </div>
      )}

      <input
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        className={styles.hiddenInput}
        ref={fileInputRef}
        onChange={onFileChange}
      />

      {error && (
        <div className={styles.errorAlert}>
          <AlertCircle size={14} className={styles.errorIcon} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
