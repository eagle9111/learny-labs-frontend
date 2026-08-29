import { useState, useEffect, useRef, useCallback } from 'react';

export interface ShowcaseScenario {
  id: string;
  topicTitle: string;
  sessionBreadcrumb: string;
  goal: string;
  heading: string;
  bulletPoints: string[];
  exampleText: string;
  tutorSpeech: string;
  timer: string;
}

export const SHOWCASE_SCENARIOS: ShowcaseScenario[] = [
  {
    id: 'engineering-tables',
    topicTitle: 'Tables in Engineering',
    sessionBreadcrumb: 'Grade GENERAL - AI Tutor Session | tables structure in engineering',
    goal: "Today's Goal: Tables in Engineering",
    heading: 'Engineers turn messy data into organized tables so they can:',
    bulletPoints: [
      'Compare materials & structural properties',
      'Look up manufacturing standards & tolerances',
      'Spot stress trends and make critical design choices',
    ],
    exampleText: 'A lookup table of I-beam sizes vs. maximum load capacity.',
    tutorSpeech:
      "Welcome! I'm your AI tutor, and today we're exploring tables in engineering — how engineers organize complex data so it's clear and actionable. When you hear 'engineering table,' what comes to mind first? A material spec sheet or a stress matrix?",
    timer: '59:35',
  },
  {
    id: 'quantum-computing',
    topicTitle: 'Quantum Superposition',
    sessionBreadcrumb: 'Calculus IV & Physics - AI Session | quantum state evolution',
    goal: "Today's Goal: Wavefunction Superposition & Dirac Notation",
    heading: 'Quantum states combine as coherent linear superpositions:',
    bulletPoints: [
      'State vectors |ψ⟩ in complex Hilbert space',
      'Unitary evolution governed by the Schrödinger equation',
      'Probability normalization ∑|c_i|² = 1',
    ],
    exampleText: 'State |ψ⟩ = (1/√2)|0⟩ + (1/√2)|1⟩ in a quantum register.',
    tutorSpeech:
      'In quantum computing, a qubit is not simply 0 or 1, but exists in a superposition of both basis states simultaneously. What happens to the state vector when we apply a Hadamard gate H?',
    timer: '54:12',
  },
  {
    id: 'differential-geometry',
    topicTitle: 'Gauss-Bonnet Theorem',
    sessionBreadcrumb: 'Advanced Mathematics - AI Session | differential geometry & topology',
    goal: "Today's Goal: Topological Invariants on 2D Manifolds",
    heading: 'Curvature and topology link seamlessly via integral geometry:',
    bulletPoints: [
      'Gaussian curvature K integrated over interior surface M',
      'Boundary term geodesic curvature kg along perimeter ∂M',
      'Global Euler characteristic invariant 2πχ(M)',
    ],
    exampleText: 'A sphere with χ=2 has total integrated Gaussian curvature equal to 4π.',
    tutorSpeech:
      "Let's trace Euler's topological characteristic step-by-step. If we deform a sphere into a coffee cup, why does the integral of curvature stay exactly 4π? Think about topological invariance.",
    timer: '48:20',
  },
];

export const useLandingHeroShowcase = () => {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [isChanging, setIsChanging] = useState(false);
  const [scrollFactor, setScrollFactor] = useState(0);
  const showcaseRef = useRef<HTMLDivElement | null>(null);

  // Auto-cycle scenarios every 5.5 seconds smoothly
  useEffect(() => {
    const interval = setInterval(() => {
      setIsChanging(true);
      setTimeout(() => {
        setScenarioIndex((prev) => (prev + 1) % SHOWCASE_SCENARIOS.length);
        setIsChanging(false);
      }, 350);
    }, 5500);

    return () => clearInterval(interval);
  }, []);

  // Smooth scroll full-bleed expansion calculation (Antigravity video style)
  const handleScroll = useCallback(() => {
    if (!showcaseRef.current) return;
    const rect = showcaseRef.current.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    // As element enters and approaches middle of screen, progress goes 0 -> 1
    const elementMiddle = rect.top + rect.height * 0.3;
    const startExpand = windowHeight * 0.95;
    const endExpand = windowHeight * 0.25;

    const progress = Math.max(
      0,
      Math.min(1, (startExpand - elementMiddle) / (startExpand - endExpand))
    );
    setScrollFactor(progress);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return {
    scenario: SHOWCASE_SCENARIOS[scenarioIndex],
    isChanging,
    scrollFactor,
    showcaseRef,
    scenarioIndex,
    totalScenarios: SHOWCASE_SCENARIOS.length,
    setScenarioIndex: (index: number) => {
      setIsChanging(true);
      setTimeout(() => {
        setScenarioIndex(index);
        setIsChanging(false);
      }, 250);
    },
  };
};
