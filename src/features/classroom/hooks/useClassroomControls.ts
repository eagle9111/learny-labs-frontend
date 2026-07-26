import { useRef, ChangeEvent } from 'react';

export const useClassroomControls = (onUploadFile: (file: File) => void) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(file);
      e.target.value = '';
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return {
    state: {
      fileInputRef,
    },
    actions: {
      handleFileChange,
      triggerFileUpload,
    },
  };
};
