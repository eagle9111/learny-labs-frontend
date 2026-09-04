import { useState, useEffect, useRef, useCallback } from 'react';

export type ShowcaseFeatureCategory = 'tables' | 'code' | 'simulation' | 'quizzes' | 'mermaid';

export interface ShowcaseSlide {
  id: ShowcaseFeatureCategory;
  title: string;
  sessionBreadcrumb: string;
  timer: string;
  tutorSpeech: string;
  content: string;
  referenceNote: {
    title: string;
    subtext: string;
    formulaExpression: string;
    formulaLabels?: { math: string; label: string }[];
    bullets: string[];
    footerNote: string;
  };
}

export const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'tables',
    title: 'Synaptic Transmission & Ion Flux Dynamics',
    sessionBreadcrumb: 'Neurobiology - AI Medical Session | cellular electrophysiology',
    timer: '59:35',
    tutorSpeech:
      "Action potentials propagate via voltage-gated ion channels. Notice in the table how sodium influx triggers rapid depolarization, followed by delayed potassium efflux to restore the resting potential.",
    content: JSON.stringify({
      columns: ['Phase', 'Primary Ion', 'Channel State', 'Membrane Potential', 'Duration'],
      rows: [
        ['Resting', 'K⁺ Leak', 'Closed Na⁺ / Open K⁺', '-70 mV', 'Baseline'],
        ['Threshold', 'Na⁺ Influx', 'Voltage Gates Trigger', '-55 mV', '0.2 ms'],
        ['Peak Depol', 'Na⁺ Rush', 'Full Open Na⁺', '+30 mV', '0.5 ms'],
        ['Repolarization', 'K⁺ Efflux', 'Inactivated Na⁺ / Open K⁺', '-70 mV', '1.0 ms'],
      ],
    }),
    referenceNote: {
      title: 'Action Potential Phases & Ion Gating',
      subtext: 'Voltage-gated channel dynamics across the neural membrane.',
      formulaExpression: 'Resting (-70 mV) ➔ Depol (+30 mV) ➔ Repol (-70 mV)',
      formulaLabels: [
        { math: 'Na⁺', label: 'depolarization influx' },
        { math: 'K⁺', label: 'repolarization efflux' },
      ],
      bullets: [
        '• Resting State: Na⁺/K⁺ pump maintains negative intracellular gradient',
        '• Depolarization: Rapid positive feedback opens voltage-gated Na⁺ gates',
        '• Refractory Period: Inactivated sodium channels prevent reverse firing',
      ],
      footerNote: 'Enables rapid, unidirectional signal transmission across neural synapses.',
    },
  },
  {
    id: 'code',
    title: 'Optimistic UI & Cache Revalidation',
    sessionBreadcrumb: 'Computer Science - AI Session | full-stack system architecture',
    timer: '52:10',
    tutorSpeech:
      "Optimistic UI updates local client state immediately before the network request finishes. If the server rejects the transaction, we seamlessly roll back to the saved snapshot without jarring the user.",
    content: JSON.stringify({
      title: 'optimistic_mutation.ts',
      language: 'typescript',
      code: `async function toggleBookmark(postId: string) {
  // 1. Snapshot previous state for rollback
  const previousState = cache.get(postId);
  
  // 2. Optimistic instant UI update
  cache.set(postId, { ...previousState, isSaved: true });
  
  try {
    await api.post(\`/posts/\${postId}/bookmark\`);
  } catch (error) {
    // 3. Rollback on network rejection
    cache.set(postId, previousState);
    notify('Failed to save bookmark');
  }
}`,
      editable: false,
    }),
    referenceNote: {
      title: 'State Invalidation & Reconciliation',
      subtext: 'Client mutation lifecycle with zero perceived visual latency.',
      formulaExpression: 'Optimistic Update ➔ API Request ➔ Settle / Rollback',
      formulaLabels: [
        { math: 'UI', label: 'instant local update' },
        { math: 'Cache', label: 'snapshot fallback' },
      ],
      bullets: [
        '• Zero Latency: Visual state mutates in < 16ms before server response',
        '• Deterministic Rollback: In-memory snapshot guarantees failure safety',
        '• Eventual Consistency: Background revalidation synchronizes truth',
      ],
      footerNote: 'Eliminates loading spinners while preserving strict data integrity.',
    },
  },
  {
    id: 'simulation',
    title: 'Quantum Superposition & Wave Mechanics',
    sessionBreadcrumb: 'Physics & Astronomy - AI Session | wavepacket dynamics',
    timer: '47:45',
    tutorSpeech:
      "When we apply a Hadamard gate to qubit |0⟩, it transitions into an equal superposition |ψ⟩ = (1/√2)|0⟩ + (1/√2)|1⟩. Notice how probability amplitudes normalize to unity.",
    content: JSON.stringify({
      title: 'Quantum Superposition Simulation',
      simulation_type: 'physics',
      description: 'Dynamic harmonic wave oscillation in complex Hilbert space.',
      parameters_json: '[]',
      code: `function draw(ctx, width, height, time, params) {
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, width, height);
  
  // Background grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 30) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y < height; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }

  // Wavepacket harmonic
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x < width; x += 2) {
    const envelope = Math.exp(-Math.pow((x - width / 2) / 85, 2));
    const y = height / 2 + Math.sin(x * 0.04 - time * 3.5) * 45 * envelope;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Secondary probability phase
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 0; x < width; x += 2) {
    const envelope = Math.exp(-Math.pow((x - width / 2) / 85, 2));
    const y = height / 2 + Math.cos(x * 0.04 - time * 3.5) * 28 * envelope;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Title info
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('Ψ(x,t) Quantum Superposition Wavepacket', 16, 26);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px monospace';
  ctx.fillText('Probability density |Ψ|² normalized to 1.0', 16, 44);
}`,
    }),
    referenceNote: {
      title: 'Quantum State Vector & Wavepacket',
      subtext: 'Superposition of orthonormal basis states in Hilbert space.',
      formulaExpression: '|ψ⟩ = α|0⟩ + β|1⟩   where   |α|² + |β|² = 1',
      formulaLabels: [
        { math: '|α|²', label: 'Prob(|0⟩)' },
        { math: '|β|²', label: 'Prob(|1⟩)' },
      ],
      bullets: [
        '• Hadamard transformation creates equal amplitudes: α = β = 1 / √2',
        '• Continuous wavepacket Ψ(x,t) = A · e^(-(x-x₀)²/2σ²) · e^(i(kx - ωt))',
        '• Measurement collapses the superposition into a single deterministic state',
      ],
      footerNote: 'Probability density is strictly preserved under unitary evolution.',
    },
  },
  {
    id: 'quizzes',
    title: 'SaaS Valuation & Growth Unit Economics',
    sessionBreadcrumb: 'Finance & Business - AI Session | venture capital & unit metrics',
    timer: '41:15',
    tutorSpeech:
      "Venture-scale software businesses are evaluated on unit economics and retention. Review the core metrics and test your understanding of cohort expansion.",
    content: JSON.stringify({
      question:
        'Which core metric best demonstrates strong product-market fit and customer expansion without incremental marketing spend?',
      options: [
        'Gross Margin % over 70%',
        'Net Revenue Retention (NRR) > 120%',
        'Top-of-funnel website impressions',
        'Total company headcount',
      ],
      correct_index: 1,
      explanation:
        'NRR above 120% indicates that expansion revenue from existing customers exceeds all churn and contraction, compounding ARR organically.',
    }),
    referenceNote: {
      title: 'Unit Economics & Capital Efficiency',
      subtext: 'Fundamental benchmarks for sustainable subscription growth.',
      formulaExpression: 'Rule of 40: Growth Rate (%) + FCF Margin (%) ≥ 40%',
      formulaLabels: [
        { math: 'LTV / CAC', label: 'ROI > 3.0×' },
        { math: 'Payback', label: '< 12 months' },
      ],
      bullets: [
        '• LTV / CAC Ratio: > 3.0× signals highly efficient go-to-market channels',
        '• Net Revenue Retention: > 120% proves compound organic expansion',
        '• CAC Payback: Under 12 months ensures fast working capital turnaround',
      ],
      footerNote: 'Strong unit economics maximize runway and enterprise valuation.',
    },
  },
  {
    id: 'mermaid',
    title: 'Multimodal Lecture Agent Architecture',
    sessionBreadcrumb: 'Artificial Intelligence - AI Session | real-time speech & vision pipeline',
    timer: '36:50',
    tutorSpeech:
      'Here is the complete real-time routing graph of our Multimodal Lecture Agent orchestrating audio streaming, blackboard derivations, and adaptive testing.',
    content: `graph LR
    A[Student Voice Audio] --> B(Edge Whisper STT)
    B --> C{Learny Multimodal Agent}
    C --> D[Smart Chalkboard Engine]
    C --> E[Derivation & Visual Prover]
    C --> F[Assessment Quiz Generator]`,
    referenceNote: {
      title: 'Full-Duplex Edge Orchestration',
      subtext: 'Sub-300ms multimodal audio and chalkboard synthesis.',
      formulaExpression: 'Latency_total = TTFT_STT + TTFT_LLM + TTFT_TTS ≈ 280ms',
      formulaLabels: [
        { math: 'STT', label: 'speech-to-text' },
        { math: 'TTS', label: 'audio synthesis' },
      ],
      bullets: [
        '• Full-duplex WebSocket streams raw audio chunks concurrently',
        '• Agent emits synchronized phonemes and interactive visual tool calls',
        '• Client-side reactive canvas updates at silky smooth 60 FPS',
      ],
      footerNote: 'Enables natural human-like turn taking with zero awkward pauses.',
    },
  },
];

export const useShowcaseInteractiveFeatures = () => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [scrollFactor, setScrollFactor] = useState(0);
  const [isCursorHovering, setIsCursorHovering] = useState(false);

  // Smooth lerp cursor tracking
  const [renderedCursorPos, setRenderedCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetCursorRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const currentCursorRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Momentum Inertia Scroll Tracking
  const targetScrollFactorRef = useRef<number>(0);
  const currentScrollFactorRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const lastLogTimeRef = useRef<number>(0);

  const showcaseTrackRef = useRef<HTMLDivElement | null>(null);

  // 60 FPS Loop for both Magnetic Cursor and Smooth Scroll Momentum
  useEffect(() => {
    const updateMotion = (timestamp: number) => {
      // 1. Magnetic Cursor Lerp
      const targetC = targetCursorRef.current;
      const currentC = currentCursorRef.current;
      currentC.x += (targetC.x - currentC.x) * 0.22;
      currentC.y += (targetC.y - currentC.y) * 0.22;
      setRenderedCursorPos({ x: currentC.x, y: currentC.y });

      // 2. Smooth Scroll Momentum Inertia Lerp
      const targetS = targetScrollFactorRef.current;
      const currentS = currentScrollFactorRef.current;
      currentScrollFactorRef.current += (targetS - currentS) * 0.085;
      setScrollFactor(currentScrollFactorRef.current);

      animFrameRef.current = requestAnimationFrame(updateMotion);
    };

    animFrameRef.current = requestAnimationFrame(updateMotion);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Calibrated Scroll Calculation: Starts expanding right as user scrolls from top
  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY || window.pageYOffset || 0;

    // Timeline mapping:
    // scrollY 0px -> 60px: Initial compact pause (scale 0.55)
    // scrollY 60px -> 450px: Smooth, gradual expansion to Full Screen (scale 0.55 -> 1.00)
    // scrollY 450px -> 950px: Full Screen Plateau (scale 1.00)
    // scrollY > 950px: Smooth collapse back toward 0.70
    let factor = 0;
    if (scrollY <= 40) {
      factor = 0;
    } else if (scrollY <= 360) {
      const t = (scrollY - 40) / 320;
      factor = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    } else {
      factor = 1.0;
    }

    targetScrollFactorRef.current = factor;
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Handle custom cursor tracking
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    targetCursorRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  const handleMouseEnter = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const initialX = e.clientX - rect.left;
    const initialY = e.clientY - rect.top;
    targetCursorRef.current = { x: initialX, y: initialY };
    currentCursorRef.current = { x: initialX, y: initialY };
    setRenderedCursorPos({ x: initialX, y: initialY });
    setIsCursorHovering(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsCursorHovering(false);
  }, []);

  // Switch to next slide
  const nextSlide = useCallback(() => {
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveSlideIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
      setIsTransitioning(false);
    }, 180);
  }, []);

  return {
    activeSlide: SHOWCASE_SLIDES[activeSlideIndex],
    activeSlideIndex,
    totalSlides: SHOWCASE_SLIDES.length,
    isTransitioning,
    scrollFactor,
    showcaseTrackRef,
    cursorPos: renderedCursorPos,
    isCursorHovering,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
    nextSlide,
  };
};
