import { MAX_TOTAL_SIZE_BYTES } from '@/core/utils/fileValidation';

export interface GroupedFileItem {
  doc: any;
  originalIndex: number;
}

export type GroupedFiles = Record<string, GroupedFileItem[]>;

export class SessionFileService {
  public static calculateTotalSizeBytes(documents: any[]): number {
    return documents.reduce((acc, doc) => acc + (doc.size_bytes || 0), 0);
  }

  public static calculateTotalSizeMB(documents: any[]): number {
    const totalBytes = this.calculateTotalSizeBytes(documents);
    return totalBytes / 1024 / 1024;
  }

  public static calculateProgressPercent(documents: any[]): number {
    const totalBytes = this.calculateTotalSizeBytes(documents);
    return Math.min((totalBytes / MAX_TOTAL_SIZE_BYTES) * 100, 100);
  }

  public static groupDocumentsByType(documents: any[]): GroupedFiles {
    const groupedFiles: GroupedFiles = {
      image: [],
      document: [],
      audio: [],
      video: [],
      other: [],
    };

    documents.forEach((doc, index) => {
      let matched = false;
      const filename = doc.filename || '';
      const ext = filename.split('.').pop()?.toLowerCase() || '';

      if (['png', 'jpg', 'jpeg', 'gif'].includes(ext)) {
        groupedFiles.image.push({ doc, originalIndex: index });
        matched = true;
      } else if (['pdf', 'txt', 'doc', 'docx'].includes(ext)) {
        groupedFiles.document.push({ doc, originalIndex: index });
        matched = true;
      } else if (['mp3', 'wav', 'ogg'].includes(ext)) {
        groupedFiles.audio.push({ doc, originalIndex: index });
        matched = true;
      } else if (['mp4', 'mov', 'avi'].includes(ext)) {
        groupedFiles.video.push({ doc, originalIndex: index });
        matched = true;
      }

      if (!matched) {
        groupedFiles.other.push({ doc, originalIndex: index });
      }
    });

    return groupedFiles;
  }
}
