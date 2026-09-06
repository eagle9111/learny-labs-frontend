/**
 * ScreenRecorderService
 * 100% Client-side local screen & audio recorder engine.
 * Captures clean web app tab video (displaySurface: 'browser'), mixes mic audio (STT input)
 * and display audio (TTS output), and downloads recorded video directly onto the user's local device.
 */

export class ScreenRecorderService {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private displayStream: MediaStream | null = null;
  private micStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private isRecordingState: boolean = false;
  private onStopCallback: (() => void) | null = null;

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      !!navigator.mediaDevices &&
      typeof navigator.mediaDevices.getDisplayMedia === 'function'
    );
  }

  public getIsRecording(): boolean {
    return this.isRecordingState;
  }

  public async startRecording(onStop?: () => void): Promise<boolean> {
    if (!this.isSupported()) {
      return false;
    }
    if (this.isRecordingState) return true;

    try {
      this.onStopCallback = onStop || null;
      this.recordedChunks = [];

      // 1. Capture screen video stream (constrained to browser tab to exclude OS notifications / URL bars)
      this.displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'browser'
        } as any,
        audio: true,
        preferCurrentTab: true,
        selfBrowserSurface: 'include'
      } as any);

      // 2. Capture microphone audio stream if available
      try {
        this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      } catch (micErr) {
        console.warn('[ScreenRecorderService] Microphone stream unaccessible or muted:', micErr);
      }

      // 3. Mix audio streams using Web Audio API AudioContext
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioCtx();
      const dest = this.audioContext.createMediaStreamDestination();

      if (this.displayStream.getAudioTracks().length > 0) {
        const displayAudioSource = this.audioContext.createMediaStreamSource(
          new MediaStream([this.displayStream.getAudioTracks()[0]])
        );
        displayAudioSource.connect(dest);
      }

      if (this.micStream && this.micStream.getAudioTracks().length > 0) {
        const micAudioSource = this.audioContext.createMediaStreamSource(this.micStream);
        micAudioSource.connect(dest);
      }

      // 4. Build combined stream (Video track + mixed Audio track)
      const tracks: MediaStreamTrack[] = [...this.displayStream.getVideoTracks()];
      if (dest.stream.getAudioTracks().length > 0) {
        tracks.push(dest.stream.getAudioTracks()[0]);
      } else if (this.displayStream.getAudioTracks().length > 0) {
        tracks.push(this.displayStream.getAudioTracks()[0]);
      }

      const combinedStream = new MediaStream(tracks);

      // Handle user clicking native browser "Stop sharing" bar
      this.displayStream.getVideoTracks()[0].onended = () => {
        this.stopRecording();
      };

      // 5. Select supported mimeType
      const mimeType = this.getSupportedMimeType();
      this.mediaRecorder = new MediaRecorder(combinedStream, mimeType ? { mimeType } : undefined);

      this.mediaRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        this.downloadRecordingLocally(mimeType);
        this.cleanup();
        if (this.onStopCallback) {
          this.onStopCallback();
        }
      };

      this.mediaRecorder.start(1000); // Save chunk every 1 second
      this.isRecordingState = true;
      return true;

    } catch (error) {
      console.error('[ScreenRecorderService] Failed to start screen recording:', error);
      this.cleanup();
      return false;
    }
  }

  public stopRecording(): void {
    if (!this.isRecordingState || !this.mediaRecorder) return;
    try {
      if (this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop();
      }
    } catch (err) {
      console.error('[ScreenRecorderService] Error stopping MediaRecorder:', err);
    }
  }

  private downloadRecordingLocally(mimeType: string): void {
    if (this.recordedChunks.length === 0) return;

    const blobType = mimeType || 'video/webm';
    const blob = new Blob(this.recordedChunks, { type: blobType });
    const url = URL.createObjectURL(blob);

    const ext = blobType.includes('mp4') ? 'mp4' : 'webm';
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const fileName = `learny-labs-classroom-${timestamp}.${ext}`;

    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();

    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  private getSupportedMimeType(): string {
    const types = [
      'video/mp4;codecs=avc1,mp4a',
      'video/mp4;codecs=h264,aac',
      'video/mp4;codecs=avc1',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    return '';
  }

  private cleanup(): void {
    this.isRecordingState = false;

    if (this.displayStream) {
      this.displayStream.getTracks().forEach((t) => t.stop());
      this.displayStream = null;
    }

    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }

    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }

    this.mediaRecorder = null;
  }
}

export const screenRecorderService = new ScreenRecorderService();
