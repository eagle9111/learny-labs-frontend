import { useEffect, useRef, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  color: string;
  size: number;
  speed: number;
  phase: number;
}

const PARTICLE_COUNT = 900;
const SPHERE_RADIUS = 340;

// Spectral dot colors matching Google Antigravity's colorful point cloud
const COLOR_PALETTE = [
  'rgba(99, 102, 241, 0.75)',  // Indigo
  'rgba(147, 51, 234, 0.75)',  // Purple
  'rgba(236, 72, 153, 0.75)',  // Pink
  'rgba(245, 158, 11, 0.75)',  // Amber / Gold
  'rgba(239, 68, 68, 0.75)',   // Coral Red
  'rgba(59, 130, 246, 0.75)',  // Cyan / Blue
  'rgba(16, 185, 129, 0.75)',  // Emerald
];

export const useParticleField = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; targetX: number; targetY: number }>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });
  const scrollRef = useRef<number>(0);

  // Initialize particles with Fibonacci sphere distribution
  const particlesRef = useRef<Particle[]>([]);

  const initParticles = useCallback(() => {
    const particles: Particle[] = [];
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / PARTICLE_COUNT);

      // Vary radius slightly for volumetric depth
      const radiusVariation = SPHERE_RADIUS * (0.65 + Math.random() * 0.7);
      const x = radiusVariation * Math.sin(phi) * Math.cos(theta);
      const y = radiusVariation * Math.sin(phi) * Math.sin(theta);
      const z = radiusVariation * Math.cos(phi);

      const color = COLOR_PALETTE[i % COLOR_PALETTE.length];
      const size = 1.2 + Math.random() * 2.2;
      const speed = 0.0006 + Math.random() * 0.0008;
      const phase = Math.random() * Math.PI * 2;

      particles.push({
        x,
        y,
        z,
        baseX: x,
        baseY: y,
        baseZ: z,
        color,
        size,
        speed,
        phase,
      });
    }

    particlesRef.current = particles;
  }, []);

  useEffect(() => {
    initParticles();
  }, [initParticles]);

  // Handle mouse movement for interactive parallax
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const normalizedX = (e.clientX - windowWidth / 2) / (windowWidth / 2);
    const normalizedY = (e.clientY - windowHeight / 2) / (windowHeight / 2);

    mouseRef.current.targetX = normalizedX * 0.45;
    mouseRef.current.targetY = normalizedY * 0.45;
  }, []);

  // Handle scroll to expand / disperse particles
  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY || window.pageYOffset;
    scrollRef.current = Math.min(scrollY / 800, 1.5);
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [handleMouseMove, handleScroll]);

  // Animation render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let angleX = 0;
    let angleY = 0;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.parentElement?.clientWidth || window.innerWidth;
      const height = canvas.parentElement?.clientHeight || 750;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const render = (time: number) => {
      const width = canvas.parentElement?.clientWidth || window.innerWidth;
      const height = canvas.parentElement?.clientHeight || 750;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      // Smooth mouse interpolation
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      angleY += 0.002 + mouseRef.current.x * 0.004;
      angleX = mouseRef.current.y * 0.4;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const fov = 650;
      const scrollExpansion = 1 + scrollRef.current * 0.65;

      // Sort particles by Z depth for realistic alpha blending
      const particles = particlesRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Organic wave pulsation
        const wave = Math.sin(time * p.speed + p.phase) * 16;
        const currentRadiusFactor = scrollExpansion;

        const px = (p.baseX + wave) * currentRadiusFactor;
        const py = (p.baseY + wave) * currentRadiusFactor;
        const pz = (p.baseZ + wave) * currentRadiusFactor;

        // 3D Rotation Math (around Y then X axis)
        const x1 = px * cosY - pz * sinY;
        const z1 = pz * cosY + px * sinY;

        const y2 = py * cosX - z1 * sinX;
        const z2 = z1 * cosX + py * sinX;

        // Perspective Projection
        const distance = fov + z2;
        if (distance <= 0) continue;

        const scale = fov / distance;
        const screenX = centerX + x1 * scale;
        const screenY = centerY + y2 * scale;

        // Depth-based opacity and point size
        const depthAlpha = Math.max(0.12, Math.min(0.9, (z2 + SPHERE_RADIUS) / (2 * SPHERE_RADIUS)));
        const pointSize = Math.max(0.6, p.size * scale);

        ctx.beginPath();
        ctx.arc(screenX, screenY, pointSize, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace('0.75', (depthAlpha * 0.85).toFixed(2));
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return { canvasRef };
};
