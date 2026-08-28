import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WhisperSetupModal } from '../WhisperSetupModal';
import { WhisperModelStatus } from '../../../services/stt/whisper_stt.service';

describe('WhisperSetupModal Component', () => {
  it('does not render when isOpen is false', () => {
    const { container } = render(
      <WhisperSetupModal
        isOpen={false}
        status={WhisperModelStatus.UNLOADED}
        progress={0}
        errorMessage={null}
        onStartDownload={vi.fn()}
        onEnterClassroom={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders initial setup prompt with size badge and triggers download on button click', () => {
    const onDownloadMock = vi.fn();
    render(
      <WhisperSetupModal
        isOpen={true}
        status={WhisperModelStatus.UNLOADED}
        progress={0}
        errorMessage={null}
        onStartDownload={onDownloadMock}
        onEnterClassroom={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /Download Voice Engine/i })).toBeDefined();
    expect(screen.getByText(/Download Size: ~39 MB/)).toBeDefined();
    const downloadBtn = screen.getByRole('button', { name: /Download Voice Engine/i });
    expect(downloadBtn).toBeDefined();

    fireEvent.click(downloadBtn);
    expect(onDownloadMock).toHaveBeenCalledTimes(1);
  });

  it('renders downloading state with clean progress bar and percentage', () => {
    render(
      <WhisperSetupModal
        isOpen={true}
        status={WhisperModelStatus.DOWNLOADING}
        progress={45}
        errorMessage={null}
        onStartDownload={vi.fn()}
        onEnterClassroom={vi.fn()}
      />
    );

    expect(screen.getByText('Downloading Voice Engine')).toBeDefined();
    expect(screen.getAllByText(/45%/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Downloading speech model\.\.\./)).toBeDefined();
    expect(screen.getByText(/Downloading \(45%\)\.\.\./)).toBeDefined();
  });

  it('renders ready state with Enter Session button when ready', () => {
    const onEnterMock = vi.fn();
    render(
      <WhisperSetupModal
        isOpen={true}
        status={WhisperModelStatus.READY}
        progress={100}
        errorMessage={null}
        onStartDownload={vi.fn()}
        onEnterClassroom={onEnterMock}
      />
    );

    expect(screen.getByText('Voice Engine Ready!')).toBeDefined();
    const enterBtn = screen.getByRole('button', { name: /Enter Session/i });
    expect(enterBtn).toBeDefined();

    fireEvent.click(enterBtn);
    expect(onEnterMock).toHaveBeenCalledTimes(1);
  });

  it('shows confirmation when X is clicked during active download', () => {
    const onCloseMock = vi.fn();
    render(
      <WhisperSetupModal
        isOpen={true}
        status={WhisperModelStatus.DOWNLOADING}
        progress={50}
        errorMessage={null}
        onStartDownload={vi.fn()}
        onEnterClassroom={vi.fn()}
        onClose={onCloseMock}
      />
    );

    const closeBtn = screen.getByRole('button', { name: /Close/i });
    fireEvent.click(closeBtn);

    // Confirmation prompt appears
    expect(screen.getByText('Cancel Voice Download?')).toBeDefined();
    expect(onCloseMock).not.toHaveBeenCalled();

    // User confirms cancel
    const cancelBtn = screen.getByRole('button', { name: /Cancel Download/i });
    fireEvent.click(cancelBtn);
    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });

  it('allows immediate closing via X button when not downloading', () => {
    const onCloseMock = vi.fn();
    render(
      <WhisperSetupModal
        isOpen={true}
        status={WhisperModelStatus.UNLOADED}
        progress={0}
        errorMessage={null}
        onStartDownload={vi.fn()}
        onEnterClassroom={vi.fn()}
        onClose={onCloseMock}
      />
    );

    const closeBtn = screen.getByRole('button', { name: /Close/i });
    fireEvent.click(closeBtn);
    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });

  it('renders error state with retry button and fallback link', () => {
    const onSkipMock = vi.fn();
    const onRetryMock = vi.fn();
    render(
      <WhisperSetupModal
        isOpen={true}
        status={WhisperModelStatus.ERROR}
        progress={0}
        errorMessage="Network connection timed out"
        onStartDownload={onRetryMock}
        onEnterClassroom={vi.fn()}
        onSkipToWebSpeech={onSkipMock}
      />
    );

    expect(screen.getByText('Download Incomplete')).toBeDefined();
    expect(screen.getByText('Network connection timed out')).toBeDefined();

    const retryBtn = screen.getByRole('button', { name: /Retry Download/i });
    expect(retryBtn).toBeDefined();
    fireEvent.click(retryBtn);
    expect(onRetryMock).toHaveBeenCalledTimes(1);

    const skipBtn = screen.getByRole('button', { name: /Enter without high quality speech to text/i });
    expect(skipBtn).toBeDefined();
    fireEvent.click(skipBtn);
    expect(onSkipMock).toHaveBeenCalledTimes(1);
  });
});
