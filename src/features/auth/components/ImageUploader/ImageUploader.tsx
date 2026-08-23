import React, { useRef, useState, ChangeEvent } from 'react';
import { UploadCloud, RefreshCw } from 'lucide-react';
import styles from './ImageUploader.module.css';

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  currentImage?: string;
  variant?: 'compact' | 'hero';
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageSelected,
  currentImage,
  variant = 'hero',
}) => {
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const preview = localPreview || currentImage || null;

  const handleFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, SVG, WebP)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB');
      return;
    }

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
    if (file) handleFile(file);
  };

  return (
    <div className={`${styles.uploaderContainer} ${variant === 'hero' ? styles.heroVariant : ''}`}>
      <div
        className={styles.dropzoneFrame}
        onClick={() => fileInputRef.current?.click()}
        title="Click to upload or replace institutional logo"
        role="button"
        tabIndex={0}
      >
        {preview ? (
          <div className={styles.previewWrapper}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Organization Logo" className={styles.previewImage} />
            <div className={styles.previewOverlay}>
              <div className={styles.overlayAction}>
                <RefreshCw size={15} />
                <span>Click to Replace Logo</span>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.iconCircle}>
              <UploadCloud size={24} className={styles.uploadIcon} />
            </div>
            <div className={styles.emptyTextStack}>
              <span className={styles.uploadHeading}>Upload Institution Logo</span>
              <span className={styles.uploadSubtext}>
                PNG, JPG, SVG or WebP &bull; Max 5MB (Required)
              </span>
            </div>
          </div>
        )}
      </div>

      <input
        type="file"
        accept="image/*"
        className={styles.fileInput}
        ref={fileInputRef}
        onChange={onFileChange}
      />

      {error && <div className={styles.errorBanner}>{error}</div>}
    </div>
  );
};
