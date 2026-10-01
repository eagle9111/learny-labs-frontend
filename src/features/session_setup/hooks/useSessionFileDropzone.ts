import { useRef, useState } from 'react';
import { MAX_TOTAL_SIZE_BYTES, MAX_TOTAL_SIZE_MB, MAX_PROJECT_DOCUMENTS, validateFile, validateDocumentLength } from '@/core/utils/fileValidation';
import { sessionSetupApiService } from '../services/session_setup_api.service';
import { SessionFileService } from '../services/session_file.service';
import { uploadProjectDocument } from '@/core/services/project.service';
import { showAlert } from '@/core/shared/alert';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';

export const useSessionFileDropzone = (
  documents: any[],
  addDocument: (doc: any) => void,
  removeDocument: (index: number) => void | Promise<void>,
  sessionId?: string,
  projectId?: string
) => {
  const confirm = useConfirmDialogStore((state) => state.confirm);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, { progress: number, timeLeft: number | null }>>({});

  const processFiles = async (files: File[]) => {
    setIsUploading(true);

    try {
      for (const file of files) {
        if (documents.length >= MAX_PROJECT_DOCUMENTS) {
          showAlert.error(`Project document limit reached. You can attach at most ${MAX_PROJECT_DOCUMENTS} documents.`);
          break;
        }

        const errorMsg = validateFile(file);
        if (errorMsg) {
          showAlert.error(errorMsg);
          continue; // Skip invalid files
        }

        const lengthError = await validateDocumentLength(file);
        if (lengthError) {
          showAlert.error(lengthError);
          continue;
        }

        // We check size against max allowed
        const totalSizeBytes = SessionFileService.calculateTotalSizeBytes(documents);
        if (totalSizeBytes + file.size > MAX_TOTAL_SIZE_BYTES) {
          showAlert.error(`Total file size cannot exceed ${MAX_TOTAL_SIZE_MB}MB.`);
          break;
        }

        setUploadingFiles(prev => ({ ...prev, [file.name]: { progress: 0, timeLeft: null } }));

        try {
          let uploadedDoc;
          if (projectId) {
            uploadedDoc = await uploadProjectDocument(file, projectId, (progressEvent) => {
              if (progressEvent.total) {
                const progress = (progressEvent.loaded / progressEvent.total) * 100;
                const timeLeft = progressEvent.estimated || null;
                setUploadingFiles(prev => ({
                  ...prev,
                  [file.name]: { progress, timeLeft }
                }));
              }
            });
          } else if (sessionId) {
            uploadedDoc = await sessionSetupApiService.uploadDocument(file, sessionId, (progressEvent) => {
              if (progressEvent.total) {
                const progress = (progressEvent.loaded / progressEvent.total) * 100;
                const timeLeft = progressEvent.estimated || null;
                setUploadingFiles(prev => ({
                  ...prev,
                  [file.name]: { progress, timeLeft }
                }));
              }
            });
          } else {
            showAlert.error("Project or Session ID is required to upload documents.");
            continue;
          }
          
          addDocument(uploadedDoc);
        } catch (err: any) {
          const detailMsg = err?.response?.data?.detail || err?.message || "Failed to upload document.";
          showAlert.error(detailMsg);
          break; // Stop attempting to upload remaining files
        } finally {
          setUploadingFiles(prev => {
            const newState = { ...prev };
            delete newState[file.name];
            return newState;
          });
        }
      }
    } finally {
      setIsUploading(false);
    }
  };

  const uploadSelectedFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files));
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const allowDragDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const uploadDroppedFiles = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const previewDocument = (doc: any) => {
    const targetUrl = doc?.file_path || doc?.url || doc?.secure_url;
    if (targetUrl) {
      window.open(targetUrl, '_blank');
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const confirmAndRemoveDocument = async (e: React.MouseEvent, originalIndex: number) => {
    e.stopPropagation();
    await confirm({
      title: 'Remove Document',
      message: 'Are you sure you want to remove this document?',
      confirmText: 'Remove',
      isDestructive: true,
      action: async () => {
        await removeDocument(originalIndex);
      }
    });
  };

  const totalSizeMB = SessionFileService.calculateTotalSizeMB(documents);
  const progressPercent = SessionFileService.calculateProgressPercent(documents);
  const groupedFiles = SessionFileService.groupDocumentsByType(documents);

  return {
    state: {
      fileInputRef,
      totalSizeMB,
      progressPercent,
      groupedFiles,
      MAX_TOTAL_SIZE_MB,
      isUploading,
      uploadingFiles
    },
    actions: {
      uploadSelectedFiles,
      allowDragDrop,
      uploadDroppedFiles,
      previewDocument,
      openFileDialog,
      confirmAndRemoveDocument
    }
  };
};
