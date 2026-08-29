import { useState, useEffect, useRef, useCallback } from 'react';

export type ShowcaseFeatureCategory = 'tables' | 'code' | 'simulation' | 'quizzes' | 'mermaid';

export interface ShowcaseSlide {
  id: ShowcaseFeatureCategory;
  title: string;
  sessionBreadcrumb: string;
  timer: string;
  tutorSpeech: string;
  content: string;
}

export const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'tables',
    title: 'Material Stress & Beam Capacity Lookup',
    sessionBreadcrumb: 'Grade GENERAL - AI Tutor Session | structural engineering tables',
    timer: '59:35',
    tutorSpeech:
      "Engineers structure complex specifications into lookup tables to evaluate yield stresses and safety factors. Review the W-Shape beam specs on the board — notice how the moment capacity scales with depth.",
    content: JSON.stringify({
      columns: ['Section Profile', 'Area (cm²)', 'Yield Stress', 'Moment Ix (cm⁴)', 'Max Load'],
      rows: [
        ['W310 × 129', '165.0', '350 MPa', '30,800', '1,840 kN'],
        ['W250 × 89', '114.0', '350 MPa', '14,500', '1,220 kN'],
        ['W200 × 59', '75.6', '345 MPa', '6,090', '780 kN'],
        ['W150 × 37', '47.2', '345 MPa', '2,220', '490 kN'],
      ],
    }),
  },
  {
    id: 'code',
    title: 'Fast Fourier Transform (FFT) Algorithm',
    sessionBreadcrumb: 'Computer Science - AI Session | digital signal processing & algorithms',
    timer: '52:10',
    tutorSpeech:
      "Here is the recursive Cooley-Tukey FFT algorithm in Python. Notice how dividing the signal into even and odd indices reduces time complexity from O(N²) down to O(N log N). Let's trace the butterfly operations.",
    content: JSON.stringify({
      title: 'fft_cooley_tukey.py',
      language: 'python',
      code: `import numpy as np

def fft(x):
    N = len(x)
    if N <= 1: return x
    even = fft(x[0::2])
    odd =  fft(x[1::2])
    T = [np.exp(-2j * np.pi * k / N) * odd[k] for k in range(N // 2)]
    return [even[k] + T[k] for k in range(N // 2)] + \\
           [even[k] - T[k] for k in range(N // 2)]`,
      editable: false,
    }),
  },
  {
    id: 'simulation',
    title: 'Quantum Superposition & Wave Mechanics',
    sessionBreadcrumb: 'Advanced Physics - AI Session | quantum computing & wave mechanics',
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
  },
  {
    id: 'quizzes',
    title: 'Active Recall: Bernoulli-Navier Hypothesis',
    sessionBreadcrumb: 'Solid Mechanics - AI Session | assessment & knowledge verification',
    timer: '41:15',
    tutorSpeech:
      "Let's test your conceptual retention before moving to composite beams. Under pure bending, what happens to cross-sectional planes according to Euler-Bernoulli beam theory?",
    content: JSON.stringify({
      question:
        'Under pure bending conditions, what happens to plane cross-sections along the neutral axis according to Euler-Bernoulli theory?',
      options: [
        'They warp into hyperbolic parabolas',
        'They remain plane and perpendicular to the deformed axis',
        'They compress uniformly along both top and bottom surfaces',
      ],
      correct_index: 1,
      explanation:
        'The Euler-Bernoulli hypothesis assumes plane sections remain plane and normal to the neutral axis throughout bending.',
    }),
  },
  {
    id: 'mermaid',
    title: 'Multimodal Lecture Agent Architecture',
    sessionBreadcrumb: 'System Architecture - AI Session | multimodal orchestration pipeline',
    timer: '36:50',
    tutorSpeech:
      'Here is the complete real-time routing graph of our Multimodal Lecture Agent orchestrating audio streaming, blackboard KaTeX proofs, and adaptive testing.',
    content: `graph LR
    A[User Voice Audio] --> B(Edge Whisper STT)
    B --> C{Learny Multimodal Agent}
    C --> D[Smart Chalkboard Engine]
    C --> E[KaTeX Mathematical Prover]
    C --> F[Assessment Quiz Generator]`,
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

      // Throttled logging for real-time diagnostics
      if (timestamp - lastLogTimeRef.current > 250) {
        const renderedScale = (0.55 + currentScrollFactorRef.current * 0.45).toFixed(3);
        const scrollY = Math.round(window.scrollY || 0);
        console.log(
          `[Showcase Motion] scrollY: ${scrollY}px | targetFactor: ${targetS.toFixed(2)} | currentFactor: ${currentScrollFactorRef.current.toFixed(2)} | scale: ${renderedScale}`
        );
        lastLogTimeRef.current = timestamp;
      }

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
