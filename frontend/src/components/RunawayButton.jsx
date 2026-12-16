import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RunawayButton({
  onClick,
  children,
  className = '',
  text = 'Отклонить',
  icon,
  maxOffset = 100,
  ...props
}) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [hoverCount, setHoverCount] = useState(0);
  const [isEscaping, setIsEscaping] = useState(false);
  const buttonRef = useRef(null);
  const containerRef = useRef(null);
  const originalPositionRef = useRef({ x: 0, y: 0 });
  const escapeTimeoutRef = useRef(null);

  // Calculate distance from center
  const getDistanceFromCenter = useCallback((x, y) => {
    return Math.sqrt(x * x + y * y);
  }, []);

  // Generate new random position within bounds
  const generateNewPosition = useCallback(() => {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * maxOffset * 0.8 + maxOffset * 0.2;
    const newX = Math.cos(angle) * distance;
    const newY = Math.sin(angle) * distance;

    // Ensure we don't go too far from original
    const distFromCenter = getDistanceFromCenter(newX, newY);
    if (distFromCenter > maxOffset) {
      const factor = maxOffset / distFromCenter;
      return { x: newX * factor, y: newY * factor };
    }
    return { x: newX, y: newY };
  }, [maxOffset, getDistanceFromCenter]);

  // Handle mouse enter - button runs away
  const handleMouseEnter = useCallback((e) => {
    if (!buttonRef.current || !containerRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const containerRect = containerRef.current.getBoundingClientRect();

    // Calculate mouse position relative to button center
    const mouseX = e.clientX - rect.left - rect.width / 2;
    const mouseY = e.clientY - rect.top - rect.height / 2;

    // Run in opposite direction
    const newPos = generateNewPosition();
    // Add some opposite direction bias
    const escapeX = newPos.x - mouseX * 0.3;
    const escapeY = newPos.y - mouseY * 0.3;

    setPosition({ x: escapeX, y: escapeY });
    setHoverCount((c) => c + 1);
    setIsEscaping(true);

    // Reset escaping state after animation
    if (escapeTimeoutRef.current) clearTimeout(escapeTimeoutRef.current);
    escapeTimeoutRef.current = setTimeout(() => setIsEscaping(false), 300);
  }, [generateNewPosition]);

  // Handle click - allow click after 3+ hovers (make it eventually clickable)
  const handleClick = useCallback((e) => {
    if (hoverCount >= 3) {
      onClick?.(e);
    } else {
      // Still run away on click if not enough hovers
      handleMouseEnter({ ...e, clientX: e.clientX + 10, clientY: e.clientY });
    }
  }, [hoverCount, onClick, handleMouseEnter]);

  // Handle touch for mobile
  const handleTouchStart = useCallback((e) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      handleMouseEnter({ clientX: touch.clientX, clientY: touch.clientY });
    }
  }, [handleMouseEnter]);

  // Reset position when mouse leaves container
  const handleMouseLeave = useCallback(() => {
    // Smoothly return to center
    setPosition({ x: 0, y: 0 });
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (escapeTimeoutRef.current) clearTimeout(escapeTimeoutRef.current);
    };
  }, []);

  const buttonStyle = {
    transform: `translate(${position.x}px, ${position.y}px)`,
    transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
  };

  // Playful messages based on hover count
  const messages = [
    'Не нажимай! 😜',
    'Я убегу! 🏃‍♀️',
    'Попробуй ещё раз 😉',
    'Хорошо, нажми... 💕',
  ];

  const currentMessage = messages[Math.min(hoverCount, messages.length - 1)];

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      style={{ minWidth: '180px' }}
      onMouseLeave={handleMouseLeave}
    >
      <AnimatePresence mode="wait">
        <motion.button
          ref={buttonRef}
          onClick={handleClick}
          onMouseEnter={handleMouseEnter}
          onTouchStart={handleTouchStart}
          className={`${className} relative overflow-hidden`}
          style={buttonStyle}
          whileTap={{ scale: 0.9 }}
          {...props}
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            {icon}
            <span>{hoverCount >= 3 ? currentMessage : text}</span>
          </span>

          {/* Playful particles when escaping */}
          {isEscaping && (
            <AnimatePresence>
              {[1, 2, 3].map((i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                  animate={{
                    opacity: 0,
                    scale: 0,
                    x: (Math.random() - 0.5) * 60,
                    y: (Math.random() - 0.5) * 60,
                    rotate: (Math.random() - 0.5) * 180,
                  }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="absolute text-lg pointer-events-none"
                  style={{
                    left: '50%',
                    top: '50%',
                    transformOrigin: 'center',
                  }}
                >
                  {['💨', '✨', '💖'][i - 1]}
                </motion.span>
              ))}
            </AnimatePresence>
          )}

          {/* Heart trail */}
          {hoverCount > 0 && (
            <motion.div
              className="absolute inset-0 pointer-events-none overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.3 }}
              exit={{ opacity: 0 }}
            >
              {[...Array(5)].map((_, i) => (
                <motion.span
                  key={i}
                  className="absolute text-romantic-pink text-sm"
                  style={{
                    left: `${10 + i * 18}%`,
                    top: `${20 + (i % 2) * 40}%`,
                  }}
                  animate={{
                    y: [-10, 10, -10],
                    opacity: [0, 0.5, 0],
                    rotate: [-20, 20, -20],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.3,
                    ease: 'easeInOut',
                  }}
                >
                  💕
                </motion.span>
              ))}
            </motion.div>
          )}
        </motion.button>
      </AnimatePresence>

      {/* Tooltip hint */}
      {hoverCount > 0 && hoverCount < 3 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-romantic-pink text-white text-xs rounded-lg whitespace-nowrap shadow-soft"
        >
          {hoverCount === 1 ? 'Поймай меня! 😄' : 'Почти получилось... 🎯'}
          <motion.div
            className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-romantic-pink"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        </motion.div>
      )}
    </div>
  );
}