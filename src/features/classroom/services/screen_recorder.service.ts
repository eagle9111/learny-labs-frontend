/**
 * ScreenRecorderService
 * 100% Client-side local screen & audio recorder engine.
 * Supports:
 * 1. Native getDisplayMedia on Desktop & Android Chrome.
 * 2. In-App Dynamic Visual Canvas + Audio recording on iOS Safari & mobile devices where getDisplayMedia is restricted.
 * Downloads clean MP4/WebM video files directly onto the user's mobile or desktop device.
 */

interface CanvasWithCapture extends HTMLCanvasElement {
  captureStream(frameRequestRate?: number): MediaStream;
  webkitCaptureStream?(frameRequestRate?: number): MediaStream;
}

export class ScreenRecorderService {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private displayStream: MediaStream | null = null;
  private micStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private isRecordingState: boolean = false;
  private onStopCallback: (() => void) | null = null;
  private animFrameId: number | null = null;
  private recordingStartMs: number = 0;

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      typeof MediaRecorder !== 'undefined' &&
      !!navigator.mediaDevices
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
      this.recordingStartMs = Date.now();

      const isMobile =
        typeof navigator !== 'undefined' &&
        /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

      let videoStream: MediaStream | null = null;

      // 1. Attempt Native Screen Capture if getDisplayMedia is available
      if (
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getDisplayMedia === 'function'
      ) {
        try {
          if (isMobile) {
            // Android Chrome supports standard constraints
            videoStream = await navigator.mediaDevices.getDisplayMedia({
              video: true,
              audio: true
            });
          } else {
            // Desktop browsers: prioritize current tab
            videoStream = await navigator.mediaDevices.getDisplayMedia({
              video: {
                displaySurface: 'browser'
              } as unknown as MediaTrackConstraints,
              audio: true,
              preferCurrentTab: true,
              selfBrowserSurface: 'include'
            } as unknown as DisplayMediaStreamOptions);
          }
          this.displayStream = videoStream;
        } catch (err) {
          console.warn('[ScreenRecorderService] Native getDisplayMedia unavailable or cancelled, falling back to in-app stream:', err);
        }
      }

      // 2. Capture Microphone Audio Stream
      try {
        this.micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          },
          video: false
        });
      } catch (micErr) {
        console.warn('[ScreenRecorderService] Microphone stream unaccessible or muted:', micErr);
      }

      // 3. Audio Context & Destination Mixer Setup
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioContext = new AudioCtx();
      const dest = this.audioContext.createMediaStreamDestination();

      if (this.micStream && this.micStream.getAudioTracks().length > 0) {
        const micAudioSource = this.audioContext.createMediaStreamSource(this.micStream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 64;
        micAudioSource.connect(this.analyser);
        micAudioSource.connect(dest);
      }

      if (this.displayStream && this.displayStream.getAudioTracks().length > 0) {
        const displayAudioSource = this.audioContext.createMediaStreamSource(
          new MediaStream([this.displayStream.getAudioTracks()[0]])
        );
        displayAudioSource.connect(dest);
      }

      // 4. Fallback: If no screen capture stream was obtained (iOS Safari or mobile without permission),
      // create a dynamic, live in-app blackboard visualizer canvas stream
      if (!videoStream || videoStream.getVideoTracks().length === 0) {
        videoStream = this.createInAppCanvasStream();
      }

      // 5. Combine Video Track with Mixed Audio Track
      const combinedTracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
      if (dest.stream.getAudioTracks().length > 0) {
        combinedTracks.push(dest.stream.getAudioTracks()[0]);
      } else if (this.micStream && this.micStream.getAudioTracks().length > 0) {
        combinedTracks.push(this.micStream.getAudioTracks()[0]);
      }

      const combinedStream = new MediaStream(combinedTracks);

      // Handle user stopping screen capture from browser system UI bar
      if (this.displayStream && this.displayStream.getVideoTracks()[0]) {
        this.displayStream.getVideoTracks()[0].onended = () => {
          this.stopRecording();
        };
      }

      // 6. Select supported MIME type (e.g. video/mp4 on iOS, video/webm on Android)
      const mimeType = this.getSupportedMimeType();
      this.mediaRecorder = new MediaRecorder(
        combinedStream,
        mimeType ? { mimeType } : undefined
      );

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

      this.mediaRecorder.start(1000); // 1-second chunks
      this.isRecordingState = true;
      return true;

    } catch (error) {
      console.error('[ScreenRecorderService] Failed to start recording:', error);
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

  /**
   * Creates an in-app dynamic whiteboard visual canvas stream for iOS Safari and mobile devices
   */
  private createInAppCanvasStream(): MediaStream {
    const canvas = document.createElement('canvas') as CanvasWithCapture;
    const isPortrait = typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : false;
    canvas.width = isPortrait ? 720 : 1280;
    canvas.height = isPortrait ? 1280 : 720;
    const ctx = canvas.getContext('2d');

    const renderLoop = () => {
      if (!ctx || !this.isRecordingState) return;

      const w = canvas.width;
      const h = canvas.height;

      // 1. Whiteboard Canvas Background
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      // 2. Subtle Engineering Grid Pattern
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 32;
      for (let x = 0; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 3. Header Card
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.lineWidth = 2;
      const cardMargin = 40;
      const cardW = w - cardMargin * 2;
      const cardH = h - cardMargin * 2;
      ctx.beginPath();
      ctx.roundRect(cardMargin, cardMargin, cardW, cardH, 24);
      ctx.fill();
      ctx.stroke();

      // 4. Logo / Title
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('Learny Labs', cardMargin + 36, cardMargin + 72);

      // 5. Recording Status Indicator Pill
      const elapsedSec = Math.floor((Date.now() - this.recordingStartMs) / 1000);
      const mins = Math.floor(elapsedSec / 60);
      const secs = elapsedSec % 60;
      const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

      // Red recording dot with pulse
      const isPulse = Math.floor(Date.now() / 600) % 2 === 0;
      ctx.fillStyle = isPulse ? '#ef4444' : '#b91c1c';
      ctx.beginPath();
      ctx.arc(w - cardMargin - 150, cardMargin + 62, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(`REC ${timeStr}`, w - cardMargin - 128, cardMargin + 70);

      // 6. Subtitle
      ctx.fillStyle = '#64748b';
      ctx.font = '500 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('Interactive Classroom Lesson Session', cardMargin + 36, cardMargin + 115);

      // 7. Divider
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
      ctx.beginPath();
      ctx.moveTo(cardMargin + 36, cardMargin + 145);
      ctx.lineTo(w - cardMargin - 36, cardMargin + 145);
      ctx.stroke();

      // 8. Animated Audio Visualizer Bars
      const numBars = 24;
      const barWidth = 14;
      const barGap = 10;
      const totalVisualizerW = numBars * (barWidth + barGap);
      const startX = (w - totalVisualizerW) / 2;
      const centerY = h / 2 + 60;

      let freqData = new Uint8Array(32);
      if (this.analyser) {
        this.analyser.getByteFrequencyData(freqData);
      }

      for (let i = 0; i < numBars; i++) {
        const val = freqData[i % freqData.length] || 10;
        const barHeight = Math.max(12, (val / 255) * 160 + Math.sin(Date.now() / 150 + i) * 10);
        const bx = startX + i * (barWidth + barGap);
        const by = centerY - barHeight / 2;

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(bx, by, barWidth, barHeight, 7);
        ctx.fill();
      }

      // 9. Status Label
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Live Session Audio & Lesson Recording', w / 2, centerY + 130);
      ctx.textAlign = 'left';

      this.animFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    if (canvas.captureStream) {
      return canvas.captureStream(24);
    } else if (canvas.webkitCaptureStream) {
      return canvas.webkitCaptureStream(24);
    }
    return new MediaStream();
  }

  private downloadRecordingLocally(mimeType: string): void {
    if (this.recordedChunks.length === 0) return;

    const blobType = mimeType || 'video/mp4';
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
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    return '';
  }

  private cleanup(): void {
    this.isRecordingState = false;

    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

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

    this.analyser = null;
    this.mediaRecorder = null;
  }
}

export const screenRecorderService = new ScreenRecorderService();
