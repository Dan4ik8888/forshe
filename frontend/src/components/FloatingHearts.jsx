import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const HEART_EMOJIS = ['💖', '💕', '💗', '💓', '💞', '💘', '❤️', '🧡', '💛', '💚', '💙', '💜'];
const COLORS = ['#FC89AC', '#FFEDA8', '#9FE2BF', '#F07095', '#F5E090', '#8AD4AA'];

export default function FloatingHearts({ count = 12 }) {
  const heartsRef = useRef([]);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const hearts = Array.from({ length: count }, (_, i) => ({
      id: i,
      emoji: HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)],
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      left: Math.random() * 100,
      size: 1 + Math.random() * 1.5,
      duration: 8 + Math.random() * 8,
      delay: Math.random() * 5,
      rotation: (Math.random() - 0.5) * 30,
    }));

    heartsRef.current = hearts;
  }, [count]);

  return (
    <div
      ref={containerRef}
      className="floating-hearts"
      aria-hidden="true"
      role="presentation"
    >
      {heartsRef.current.map((heart) => (
        <motion.span
          key={heart.id}
          className="floating-heart"
          style={{
            left: `${heart.left}%`,
            fontSize: `${heart.size}rem`,
            color: heart.color,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
            transform: `rotate(${heart.rotation}deg)`,
          }}
          initial={{ opacity: 0, y: 100, scale: 0.5 }}
          animate={{ opacity: [0, 0.6, 0.6, 0], y: [100, 0, -100, -200], scale: [0.5, 1, 1.2, 1.2] }}
          transition={{ duration: heart.duration, delay: heart.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          {heart.emoji}
        </motion.span>
      ))}
    </div>
  );
}