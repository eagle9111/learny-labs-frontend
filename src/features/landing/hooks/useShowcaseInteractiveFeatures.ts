import { useState, useEffect, useRef, useCallback } from 'react';

export type ShowcaseFeatureCategory = 'tables' | 'code' | 'simulation' | 'quizzes' | 'mermaid';

export interface ShowcaseSlide {
  id: ShowcaseFeatureCategory;
  tabLabel: string;
  title: string;
  sessionBreadcrumb: string;
  timer: string;
  tutorSpeech: string;
  question: string;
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
    tabLabel: 'Data Table',
    title: 'Interactive Data Tables',
    sessionBreadcrumb: 'Physics & Astronomy | solar system dynamics',
    timer: '58:20',
    tutorSpeech:
      "Kepler's Third Law shows that orbital period increases with distance from the Sun. Notice in the table how Jupiter takes almost 12 Earth years to complete one orbit because of its greater distance.",
    question: 'Quick check : why does Jupiter take almost 12 Earth years to complete a single orbit around the Sun ?',
    content: JSON.stringify({
      columns: ['Planet', 'Distance (AU)', 'Orbital Period', 'Surface Gravity', 'Moons'],
      rows: [
        ['Mercury', '0.39 AU', '88 days', '0.38 g', '0'],
        ['Venus', '0.72 AU', '225 days', '0.91 g', '0'],
        ['Earth', '1.00 AU', '365 days', '1.00 g', '1'],
        ['Mars', '1.52 AU', '687 days', '0.38 g', '2'],
        ['Jupiter', '5.20 AU', '11.9 years', '2.53 g', '95'],
      ],
    }),
    referenceNote: {
      title: 'Orbital Distance & Period',
      subtext: "Kepler's Third Law of Planetary Motion.",
      formulaExpression: 'T² = a³   (Period² = Distance³)',
      formulaLabels: [
        { math: 'T', label: 'Orbital period in Earth years' },
        { math: 'a', label: 'Semi-major axis distance in AU' },
      ],
      bullets: [
        '• Earth (1.0 AU): 1.0² = 1.0³ ➔ Exactly 1.0 Earth year',
        '• Mars (1.52 AU): 1.88² ≈ 1.52³ ➔ 1.88 Earth years',
        '• Jupiter (5.20 AU): 11.86² ≈ 5.20³ ➔ 11.9 Earth years',
      ],
      footerNote: 'Planets farther from the Sun travel along larger orbits at slower orbital speeds.',
    },
  },
  {
    id: 'code',
    tabLabel: 'Live Code',
    title: 'Live Code Sandbox',
    sessionBreadcrumb: 'Computer Science | interactive web application',
    timer: '54:15',
    tutorSpeech:
      'Try typing -40 into the Celsius input below. Because the conversion formula has a slope of 9/5 and an offset of 32, -40°C is the unique temperature where Celsius and Fahrenheit are identical.',
    question: 'Quick check : at what temperature are the Celsius and Fahrenheit scales exactly equal ?',
    content: JSON.stringify({
      title: 'index.html',
      language: 'html',
      code: `<!DOCTYPE html>
<html>
<head>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; padding: 20px; background: #ffffff; color: #1d1d1f; }
    .card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; max-width: 320px; margin: 0 auto; box-shadow: 0 4px 16px rgba(0,0,0,0.04); }
    h4 { margin: 0 0 12px 0; font-size: 15px; font-weight: 700; color: #1d1d1f; }
    label { font-size: 12px; font-weight: 600; color: #6e6e73; display: block; margin-bottom: 6px; }
    input { width: 100%; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 15px; outline: none; transition: border-color 0.2s; }
    input:focus { border-color: #1d1d1f; }
    .quick-btns { display: flex; gap: 6px; margin: 10px 0 14px 0; flex-wrap: wrap; }
    .btn { padding: 4px 8px; font-size: 11px; font-weight: 600; border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 6px; cursor: pointer; }
    .btn:hover { background: #e2e8f0; }
    .output-group { padding-top: 12px; border-top: 1px solid #f1f5f9; display: flex; flex-direction: column; gap: 8px; }
    .row { display: flex; justify-content: space-between; font-size: 13px; }
    .val { font-weight: 700; color: #1d1d1f; }
  </style>
</head>
<body>
  <div class="card">
    <h4>Temperature Converter</h4>
    <label>Enter Temperature (°C):</label>
    <input type="number" id="celsius" value="25" oninput="convert()" />
    <div class="quick-btns">
      <button class="btn" onclick="setTemp(0)">0°C (Freeze)</button>
      <button class="btn" onclick="setTemp(37)">37°C (Body)</button>
      <button class="btn" onclick="setTemp(100)">100°C (Boil)</button>
      <button class="btn" onclick="setTemp(-40)">-40°C</button>
    </div>
    <div class="output-group">
      <div class="row"><span>Fahrenheit:</span><span id="fVal" class="val">77.0 °F</span></div>
      <div class="row"><span>Kelvin:</span><span id="kVal" class="val">298.15 K</span></div>
    </div>
  </div>
  <script>
    function convert() {
      const c = parseFloat(document.getElementById('celsius').value) || 0;
      document.getElementById('fVal').textContent = ((c * 9 / 5) + 32).toFixed(1) + ' °F';
      document.getElementById('kVal').textContent = (c + 273.15).toFixed(2) + ' K';
    }
    function setTemp(t) {
      document.getElementById('celsius').value = t;
      convert();
    }
  </script>
</body>
</html>`,
      editable: true,
    }),
    referenceNote: {
      title: 'Temperature Scale Formulas',
      subtext: 'Linear transformations relating thermal energy units.',
      formulaExpression: '°F = (°C × 9/5) + 32   |   K = °C + 273.15',
      formulaLabels: [
        { math: '°C', label: 'Degrees Celsius' },
        { math: '°F', label: 'Degrees Fahrenheit' },
        { math: 'K', label: 'Kelvin (absolute scale)' },
      ],
      bullets: [
        '• Water Freezing: 0°C = 32°F = 273.15 K',
        '• Human Body: 37°C = 98.6°F = 310.15 K',
        '• Water Boiling: 100°C = 212°F = 373.15 K',
        '• Equality Point: -40°C = -40°F',
      ],
      footerNote: 'Celsius and Fahrenheit scales intersect uniquely at negative 40 degrees.',
    },
  },
  {
    id: 'simulation',
    tabLabel: 'Simulation',
    title: 'Interactive Physics Simulations',
    sessionBreadcrumb: 'Physics & Mechanics | oscillatory motion',
    timer: '49:30',
    tutorSpeech:
      'Notice how total mechanical energy is conserved throughout the swing. At the highest point, all energy is potential; at the bottom equilibrium, all energy converts to kinetic velocity.',
    question: 'Quick check : if you double the mass of the pendulum bob, what happens to the period T ?',
    content: JSON.stringify({
      title: 'Harmonic Pendulum Simulation',
      simulation_type: 'physics',
      description: 'Conservation of mechanical energy during harmonic pendulum oscillation.',
      parameters_json: '[]',
      code: `function draw(ctx, width, height, time, params) {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  // Background subtle grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 30) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y < height; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }

  // Pendulum geometry
  const pivotX = width / 2;
  const pivotY = 50;
  const length = Math.min(width, height) * 0.52;
  const angleMax = Math.PI / 4;
  const angle = angleMax * Math.sin(time * 2.8);

  const bobX = pivotX + length * Math.sin(angle);
  const bobY = pivotY + length * Math.cos(angle);

  // Trajectory arc
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, length, Math.PI / 2 - angleMax, Math.PI / 2 + angleMax);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rod string
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();

  // Pivot point
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 5, 0, Math.PI * 2);
  ctx.fill();

  // Pendulum bob with glowing gradient
  const grad = ctx.createRadialGradient(bobX - 4, bobY - 4, 2, bobX, bobY, 18);
  grad.addColorStop(0, '#38bdf8');
  grad.addColorStop(1, '#0284c7');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(bobX, bobY, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Kinetic & Potential Energy Bars
  const pe = Math.abs(Math.sin(angle)) / Math.sin(angleMax);
  const ke = 1 - pe;

  const barW = 100;
  const barX = 20;
  const barY = height - 55;

  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px -apple-system, sans-serif';
  ctx.fillText('Potential Energy (PE)', barX, barY);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fillRect(barX, barY + 5, barW, 6);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(barX, barY + 5, barW * pe, 6);

  ctx.fillStyle = '#94a3b8';
  ctx.fillText('Kinetic Energy (KE)', barX + 130, barY);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fillRect(barX + 130, barY + 5, barW, 6);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(barX + 130, barY + 5, barW * ke, 6);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px -apple-system, sans-serif';
  ctx.fillText('Harmonic Pendulum Oscillation', 20, 28);
}`,
    }),
    referenceNote: {
      title: 'Pendulum Harmonic Motion',
      subtext: 'Periodic oscillation under the restoring force of gravity.',
      formulaExpression: 'T = 2π × √(L / g)',
      formulaLabels: [
        { math: 'T', label: 'Period in seconds' },
        { math: 'L', label: 'Length of rod (meters)' },
        { math: 'g', label: 'Gravity = 9.8 m/s²' },
      ],
      bullets: [
        '• Maximum Angle: Velocity is 0, all energy is Potential (PE)',
        '• Bottom Center: Velocity is maximum, all energy is Kinetic (KE)',
        '• Independence of Mass: Period depends only on length and gravity',
      ],
      footerNote: 'Total mechanical energy (KE + PE) remains constant during oscillation.',
    },
  },
  {
    id: 'quizzes',
    tabLabel: 'Quiz',
    title: 'Adaptive Practice Quizzes',
    sessionBreadcrumb: 'Biology 101 | cellular respiration & ATP',
    timer: '43:00',
    tutorSpeech:
      'Mitochondria convert glucose and oxygen into ATP through cellular respiration. Select the correct organelle below to test your understanding.',
    question: "Quick check : which organelle is responsible for generating most of a cell's chemical energy (ATP) ?",
    content: JSON.stringify({
      question: "Which organelle is responsible for generating most of a cell's chemical energy (ATP)?",
      options: [
        'Ribosome',
        'Mitochondria',
        'Golgi Apparatus',
        'Endoplasmic Reticulum',
      ],
      correct_index: 1,
      explanation:
        'Mitochondria are often called the powerhouses of the cell because they produce ATP (adenosine triphosphate) through cellular respiration.',
    }),
    referenceNote: {
      title: 'Cellular Organelle Functions',
      subtext: 'Specialized subunits responsible for cell survival and metabolism.',
      formulaExpression: 'Glucose + 6O₂ ➔ 6CO₂ + 6H₂O + 36 ATP',
      formulaLabels: [
        { math: 'ATP', label: 'Cellular energy currency' },
        { math: 'O₂', label: 'Oxygen consumed' },
      ],
      bullets: [
        '• Mitochondria: Synthesize cellular energy (ATP) via respiration',
        '• Ribosomes: Build proteins by linking amino acids together',
        '• Nucleus: Houses genetic DNA and directs cellular activities',
      ],
      footerNote: 'ATP produced by mitochondria powers nearly every cellular biological process.',
    },
  },
  {
    id: 'mermaid',
    tabLabel: 'Concept Map',
    title: 'Automated Concept Maps',
    sessionBreadcrumb: 'Computer Science | network protocols & web architecture',
    timer: '38:45',
    tutorSpeech:
      'When you type a URL into a browser, it resolves the domain name into an IP address via DNS, requests data from the server, and parses the HTML/CSS to render the page.',
    question: 'Quick check : why does browser DNS caching drastically improve page load speed ?',
    content: `graph LR
    A[User Types URL] --> B(Browser DNS Lookup)
    B --> C[HTTP Request to Server]
    C --> D[(Database Query)]
    D --> E(Parse HTML & CSS)
    E --> F[Interactive Webpage]`,
    referenceNote: {
      title: 'Web Request Lifecycle',
      subtext: 'How browsers fetch and display web applications in milliseconds.',
      formulaExpression: 'Total Latency = DNS + TCP Handshake + TTFT + DOM Render',
      formulaLabels: [
        { math: 'DNS', label: 'Domain Name System' },
        { math: 'DOM', label: 'Document Object Model' },
      ],
      bullets: [
        '• 1. DNS translates domain names (e.g. google.com) into IP addresses',
        '• 2. Browser opens a secure TLS/HTTPS connection with the web server',
        '• 3. Browser parses HTML and renders the visual page layout',
      ],
      footerNote: 'DNS caching allows subsequent visits to skip network lookup entirely.',
    },
  },
];

export const useShowcaseInteractiveFeatures = () => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isCursorHovering, setIsCursorHovering] = useState(false);

  // DOM Refs for direct 60fps GPU transforms (zero React re-renders, zero inline styles)
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const boardWindowRef = useRef<HTMLDivElement | null>(null);
  const showcaseTrackRef = useRef<HTMLDivElement | null>(null);

  // Smooth lerp cursor tracking
  const targetCursorRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const currentCursorRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Momentum Inertia Scroll Tracking
  const targetScrollFactorRef = useRef<number>(0);
  const currentScrollFactorRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  // 60 FPS Loop for both Magnetic Cursor and Smooth Scroll Momentum
  useEffect(() => {
    // Initial board setup: never scale down on mobile, gentle scale on desktop
    const isMobileOrTablet = typeof window !== 'undefined' && window.innerWidth < 1024;
    if (boardWindowRef.current) {
      boardWindowRef.current.style.transform = isMobileOrTablet ? 'none' : 'scale(0.94)';
      boardWindowRef.current.style.borderRadius = '20px';
    }

    const updateMotion = () => {
      // 1. Magnetic Cursor Lerp (desktop only)
      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
        const targetC = targetCursorRef.current;
        const currentC = currentCursorRef.current;
        currentC.x += (targetC.x - currentC.x) * 0.22;
        currentC.y += (targetC.y - currentC.y) * 0.22;

        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${currentC.x}px, ${currentC.y}px, 0)`;
        }

        // 2. Smooth Scroll Momentum Inertia Lerp
        const targetS = targetScrollFactorRef.current;
        const currentS = currentScrollFactorRef.current;
        currentScrollFactorRef.current += (targetS - currentS) * 0.085;
        const scale = 0.94 + currentScrollFactorRef.current * 0.06;
        const radius = Math.max(16, 24 - currentScrollFactorRef.current * 8);

        if (boardWindowRef.current) {
          boardWindowRef.current.style.transform = `scale(${scale})`;
          boardWindowRef.current.style.borderRadius = `${radius}px`;
        }
      } else if (boardWindowRef.current) {
        boardWindowRef.current.style.transform = 'none';
        boardWindowRef.current.style.borderRadius = '16px';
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

    if (scrollY <= 40) {
      targetScrollFactorRef.current = 0;
    } else if (scrollY <= 360) {
      const t = (scrollY - 40) / 320;
      targetScrollFactorRef.current = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    } else {
      targetScrollFactorRef.current = 1.0;
    }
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
    if (cursorRef.current) {
      cursorRef.current.style.transform = `translate3d(${initialX}px, ${initialY}px, 0)`;
    }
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

  // Select specific slide
  const selectSlide = useCallback(
    (index: number) => {
      if (index === activeSlideIndex) return;
      setIsTransitioning(true);
      setTimeout(() => {
        setActiveSlideIndex(index);
        setIsTransitioning(false);
      }, 180);
    },
    [activeSlideIndex]
  );

  return {
    activeSlide: SHOWCASE_SLIDES[activeSlideIndex],
    activeSlideIndex,
    slides: SHOWCASE_SLIDES,
    totalSlides: SHOWCASE_SLIDES.length,
    isTransitioning,
    cursorRef,
    boardWindowRef,
    showcaseTrackRef,
    isCursorHovering,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
    nextSlide,
    selectSlide,
  };
};
