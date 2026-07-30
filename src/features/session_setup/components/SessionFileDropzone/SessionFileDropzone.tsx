import React from 'react';
import { UploadCloud, Eye, Image as ImageIcon, FileText, Music, Video, Trash2 } from 'lucide-react';
import { SessionFileDropzoneProps } from '@/core/interfaces/session-ui.interface';
import { InfoTooltip } from '@/core/shared/components/InfoTooltip/InfoTooltip';
import { SearchInput } from '@/core/shared/components/SearchInput/SearchInput';
import { SearchService } from '@/core/services/search.service';
import { GroupedFileItem } from '../../services/session_file.service';
import { useSessionFileDropzone } from '../../hooks/useSessionFileDropzone';
import styles from './SessionFileDropzone.module.css';

export const SessionFileDropzone: React.FC<SessionFileDropzoneProps> = ({
  documents,
  addDocument,
  removeDocument,
  sessionId,
  projectId
}) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const { state, actions } = useSessionFileDropzone(documents, addDocument, removeDocument, sessionId, projectId);
  
  return (
    <div className={styles.formGroup}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <label className={styles.label}>Study Materials</label>
        <InfoTooltip content="Supported formats: Images (PNG/JPG up to 5MB), Docs (PDF/TXT up to 15MB), Audio (MP3/WAV up to 10MB), Videos (MP4 up to 50MB)" />
      </div>
      <div 
        className={styles.fileDropZone}
        onClick={actions.openFileDialog}
        onDragOver={actions.allowDragDrop}
        onDrop={actions.uploadDroppedFiles}
        style={{ opacity: state.isUploading ? 0.6 : 1, pointerEvents: state.isUploading ? 'none' : 'auto' }}
      >
        <div className={styles.fileIconWrapper}>
          <UploadCloud size={24} className={styles.fileIcon} />
        </div>
        <span className={styles.fileText}>
          {state.isUploading ? 'Uploading...' : 'Click or drag to upload files'}
        </span>
        <span className={styles.fileSubtext}>Max {state.MAX_TOTAL_SIZE_MB}MB total</span>
        <input
          type="file"
          multiple
          ref={state.fileInputRef}
          onChange={actions.uploadSelectedFiles}
          style={{ display: 'none' }}
        />
      </div>

      {/* Progress Bar (Overall) */}
      <div className={styles.progressContainer}>
        <div className={styles.progressHeader}>
          <span className={styles.progressLabel}>Total Size</span>
          <span className={styles.progressValue}>
            {state.totalSizeMB.toFixed(2)} MB / {state.MAX_TOTAL_SIZE_MB} MB
          </span>
        </div>
        <div className={styles.progressBar}>
          <div 
            className={styles.progressFill} 
            style={{ width: `${state.progressPercent}%`, background: state.progressPercent > 90 ? 'var(--color-error)' : 'var(--color-brand-primary)' }} 
          />
        </div>
      </div>

      {Object.entries(state.uploadingFiles).length > 0 && (
        <div className={styles.fileList}>
          <div className={styles.fileCategory}>
            <h4 className={styles.categoryTitle}>Uploading...</h4>
            <div className={styles.categoryItems}>
              {Object.entries(state.uploadingFiles).map(([filename, data]: [string, any]) => (
                <div key={filename} className={styles.activeUploadItem}>
                  <div className={styles.fileInfo}>
                    <div className={styles.fileTypeIcon}>
                      <UploadCloud size={20} />
                    </div>
                    <div className={styles.fileDetails}>
                      <span className={styles.fileName}>{filename}</span>
                      <span className={styles.fileSize}>
                        {data.timeLeft !== null ? `${Math.round(data.timeLeft)}s left` : 'Processing...'}
                      </span>
                    </div>
                  </div>
                  <div className={styles.activeProgressBar}>
                    <div className={styles.activeProgressFill} style={{ width: `${data.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {documents.length > 0 && (
        <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
          <SearchInput 
            value={searchQuery} 
            onChange={setSearchQuery} 
            placeholder="Search files..."
          />
        </div>
      )}

      {documents.length > 0 && (
        <div className={styles.fileList}>
          {Object.entries(state.groupedFiles).map(([category, items]) => {
            // Use global SearchService to instantly filter files by nested filename
            const finalItems = SearchService.filterItems<GroupedFileItem>(items, searchQuery, ['doc.filename']); 

            if (finalItems.length === 0) return null;
            return (
              <div key={category} className={styles.fileCategory}>
                <h4 className={styles.categoryTitle}>{category.charAt(0).toUpperCase() + category.slice(1)}s</h4>
                <div className={styles.categoryItems}>
                  {finalItems.map(({ doc, originalIndex }) => (
                    <div key={originalIndex} className={styles.fileItem}>
                      <div className={styles.fileInfo}>
                        <div className={styles.fileTypeIcon}>
                          {category === 'image' && <ImageIcon size={20} />}
                          {category === 'document' && <FileText size={20} />}
                          {category === 'audio' && <Music size={20} />}
                          {category === 'video' && <Video size={20} />}
                          {category === 'other' && <FileText size={20} />}
                        </div>
                        <div className={styles.fileDetails}>
                          <span className={styles.fileName} onClick={(e) => { e.stopPropagation(); actions.previewDocument(doc); }}>{doc.filename}</span>
                          <span className={styles.fileSize}>{(doc.size_bytes / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                      </div>
                      <div className={styles.fileActions}>
                        <button
                          type="button"
                          className={styles.actionBtn}
                          onClick={(e) => { e.stopPropagation(); actions.previewDocument(doc); }}
                          title="Preview File"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          type="button"
                          className={`${styles.actionBtn} ${styles.deleteBtn}`}
                          onClick={(e) => actions.confirmAndRemoveDocument(e, originalIndex)}
                          title="Remove File"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
