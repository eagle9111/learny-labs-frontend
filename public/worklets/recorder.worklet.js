class RecorderWorklet extends AudioWorkletProcessor {
  constructor() {
    super();
    this.bufferSize = 4096;
    this.buffer = new Float32Array(this.bufferSize);
    this.bufferIndex = 0;
    // 'gated' is kept for backward compatibility but no longer zeroes audio;
    // barge-in VAD must see real amplitude even during AI speech.
    this.gated = false;

    this.port.onmessage = (event) => {
      if (event.data && event.data.type === 'gate') {
        this.gated = !!event.data.value;
      }
    };
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (!input || !input.length) return true;

    const channelData = input[0];

    for (let i = 0; i < channelData.length; i++) {
      // Always send real audio data so the service-side VAD can detect
      // user barge-in even while AI is speaking.
      this.buffer[this.bufferIndex++] = channelData[i];

      if (this.bufferIndex >= this.bufferSize) {
        // Attach gated flag so the service can decide whether to forward PCM
        // to the network or only use it for amplitude/barge-in detection.
        this.port.postMessage({ samples: this.buffer.slice(0), gated: this.gated });
        this.bufferIndex = 0;
      }
    }

    return true;
  }
}

registerProcessor('recorder-worklet', RecorderWorklet);
