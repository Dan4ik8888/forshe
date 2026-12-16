import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CONFETTI_COLORS = [
  '#FC89AC', // pink
  '#FFEDA8', // cream
  '#9FE2BF', // mint
  '#F07095', // pink dark
  '#F5E090', // cream dark
  '#8AD4AA', // mint dark
  '#FFFFFF', // white
  '#FFD700', // gold
];

const CONFETTI_SHAPES = ['circle', 'square', 'triangle', 'heart', 'star'];

export default function ConfettiBurst({ trigger, count = 100, origin = { x: 0.5, y: 0.3 } }) {
  const [confetti, setConfetti] = useState([]);
  const animationFrameRef = useRef(null);
  const lastTriggerRef = useRef(false);

  useEffect(() => {
    if (trigger && !lastTriggerRef.current) {
      lastTriggerRef.current = true;
      burstConfetti();
    } else if (!trigger) {
      lastTriggerRef.current = false;
    }
  }, [trigger]);

  const burstConfetti = () => {
    const newConfetti = Array.from({ length: count }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      x: origin.x * window.innerWidth + (Math.random() - 0.5) * 100,
      y: origin.y * window.innerHeight + (Math.random() - 0.5) * 100,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      shape: CONFETTI_SHAPES[Math.floor(Math.random() * CONFETTI_SHAPES.length)],
      size: Math.random() * 12 + 6,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 20,
      velocityX: (Math.random() - 0.5) * 30,
      velocityY: -Math.random() * 30 - 10,
      gravity: 0.5 + Math.random() * 0.5,
      opacity: 1,
      delay: Math.random() * 0.3,
      wobble: Math.random() * 2 + 1,
    }));

    setConfetti(newConfetti);
    animateConfetti(newConfetti);
  };

  const animateConfetti = (pieces) => {
    let startTime = null;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = (timestamp - startTime) / 1000;

      const updated = pieces.map(piece => {
        if (elapsed < piece.delay) return { ...piece, y: piece.y };

        const t = elapsed - piece.delay;
        if (t > 4) return null; // Remove after 4 seconds

        return {
          ...piece,
          x: piece.x + piece.velocityX * t,
          y: piece.y + piece.velocityY * t + 0.5 * piece.gravity * t * t * 50,
          rotation: piece.rotation + piece.rotationSpeed * t * 50,
          opacity: Math.max(0, 1 - t / 4),
        };
      }).filter(Boolean);

      setConfetti(updated);

      if (updated.length > 0) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        setConfetti([]);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const renderShape = (shape, size, color) => {
    const halfSize = size / 2;

    switch (shape) {
      case 'circle':
        return (
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ background: color }}
          />
        );
      case 'square':
        return (
          <motion.div
            className="absolute inset-0"
            style={{ background: color }}
          />
        );
      case 'triangle':
        return (
          <div className="absolute inset-0" style={{ width: 0, height: 0, borderLeft: `${halfSize}px solid transparent`, borderRight: `${halfSize}px solid transparent`, borderBottom: `${size}px solid ${color}`, margin: 'auto' }} />
        );
      case 'heart':
        return (
          <div className="absolute inset-0 flex items-center justify-center text-white text-xs" style={{ fontSize: `${size * 0.6}px`, lineHeight: 1 }}>
            ♥
          </div>
        );
      case 'star':
        return (
          <div className="absolute inset-0 flex items-center justify-center text-white text-xs" style={{ fontSize: `${size * 0.7}px`, lineHeight: 1 }}>
            ★
          </div>
        );
      default:
        return (
          <motion.div className="absolute inset-0 rounded-full" style={{ background: color }} />
        );
    }
  };

  return (
    <AnimatePresence>
      {confetti.map((piece) => (
        <motion.div
          key={piece.id}
          style={{
            position: 'fixed',
            left: piece.x,
            top: piece.y,
            width: piece.size,
            height: piece.size,
            pointerEvents: 'none',
            zIndex: 9999,
            transform: `translate(-50%, -50%) rotate(${piece.rotation}deg)`,
            opacity: piece.opacity,
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
          }}
          animate={{
            x: piece.x + piece.velocityX * 2,
            y: piece.y + piece.velocityY * 2 + 200,
            rotate: piece.rotation + 720,
            opacity: 0,
            scale: 0.5,
          }}
          transition={{
            duration: 3,
            ease: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            delay: piece.delay,
          }}
        >
          {renderShape(piece.shape, piece.size, piece.color)}
        </motion.div>
      ))}
    </AnimatePresence>
  );
}

// Canvas-based confetti for better performance
export function CanvasConfettiBurst({ trigger, count = 200 }) {
  const canvasRef = useRef(null);
  const confettiRef = useRef([]);
  const animationRef = useRef(null);
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (trigger && !triggeredRef.current) {
      triggeredRef.current = true;
      initConfetti();
    } else if (!trigger) {
      triggeredRef.current = false;
    }
  }, [trigger]);

  const initConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    confettiRef.current = Array.from({ length: count }, () => ({
      x: rect.width * 0.5 + (Math.random() - 0.5) * 200,
      y: rect.height * 0.3 + (Math.random() - 0.5) * 100,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      shape: CONFETTI_SHAPES[Math.floor(Math.random() * CONFETTI_SHAPES.length)],
      size: Math.random() * 10 + 5,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.3,
      velocityX: (Math.random() - 0.5) * 15,
      velocityY: -Math.random() * 20 - 5,
      gravity: 0.3 + Math.random() * 0.3,
      opacity: 1,
      delay: Math.random() * 0.5,
    }));

    let startTime = performance.now();

    const animate = (timestamp) => {
      const elapsed = (timestamp - startTime) / 1000;

      ctx.clearRect(0, 0, rect.width, rect.height);

      let alive = 0;
      confettiRef.current.forEach(piece => {
        if (elapsed < piece.delay) return;
        const t = elapsed - piece.delay;
        if (t > 5) return;

        alive++;
        piece.x += piece.velocityX;
        piece.y += piece.velocityY;
        piece.velocityY += piece.gravity;
        piece.rotation += piece.rotationSpeed;
        piece.opacity = Math.max(0, 1 - t / 5);

        ctx.save();
        ctx.translate(piece.x, piece.y);
        ctx.rotate(piece.rotation);
        ctx.globalAlpha = piece.opacity;
        ctx.fillStyle = piece.color;

        drawShape(ctx, piece.shape, piece.size);

        ctx.restore();
      });

      if (alive > 0) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  const drawShape = (ctx, shape, size) => {
    const half = size / 2;

    switch (shape) {
      case 'circle':
        ctx.beginPath();
        ctx.arc(0, 0, half, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'square':
        ctx.fillRect(-half, -half, size, size);
        break;
      case 'triangle':
        ctx.beginPath();
        ctx.moveTo(0, -half);
        ctx.lineTo(-half, half);
        ctx.lineTo(half, half);
        ctx.closePath();
        ctx.fill();
        break;
      case 'heart':
        ctx.font = `${size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♥', 0, size * 0.1);
        break;
      case 'star':
        ctx.font = `${size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', 0, size * 0.1);
        break;
    }
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[9998]"
      style={{ width: '100%', height: '100%' }}
    />
  );
}