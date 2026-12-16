import { useImperativeHandle, forwardRef, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Mail, Sparkles } from 'lucide-react';

const EnvelopeAnimation = forwardRef(({ senderName, recipientName, onOpen }, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const envelopeRef = useRef(null);

  useImperativeHandle(ref, () => ({
    open: () => {
      setIsOpen(true);
      setTimeout(() => setShowLetter(true), 600);
      setTimeout(() => onOpen?.(), 1200);
    },
  }));

  const handleClick = () => {
    if (!isOpen) {
      setIsOpen(true);
      setTimeout(() => setShowLetter(true), 600);
      setTimeout(() => onOpen?.(), 1200);
    }
  };

  return (
    <div className="relative" onClick={handleClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && handleClick()}>
      {/* Floating particles */}
      <AnimatePresence>
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0, y: 0 }}
            animate={{ opacity: [0, 0.6, 0], scale: [0, 1, 0], y: [0, -60, -120] }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
            className="absolute text-romantic-pink pointer-events-none"
            style={{
              left: `${15 + i * 8}%`,
              top: `${40 + (i % 3) * 15}%`,
              fontSize: `${0.8 + (i % 3) * 0.4}rem`,
            }}
          >
            {['✨', '💖', '💕', '✨', '💗', '💓', '✨', '💞'][i]}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Envelope */}
      <motion.div
        className="relative w-72 h-48 mx-auto cursor-pointer"
        animate={{ y: isOpen ? -20 : 0 }}
        transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
        whileHover={{ y: isOpen ? -25 : -8, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Envelope back */}
        <motion.div
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-romantic-cream to-romantic-pink/20 shadow-glow transform rotate-y-180 backface-hidden"
          style={{ transformStyle: 'preserve-3d' }}
        />

        {/* Envelope body */}
        <motion.div
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white to-romantic-cream/50 shadow-soft border border-romantic-pink/10"
          style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
          animate={{
            rotateX: isOpen ? -180 : 0,
          }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {/* Flap */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-1/2 rounded-t-2xl bg-gradient-to-b from-romantic-pink/10 to-romantic-pink/5 border-b border-romantic-pink/10"
            style={{ transformOrigin: 'bottom center', transformStyle: 'preserve-3d' }}
            animate={{
              rotateX: isOpen ? -160 : 0,
            }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {/* Heart seal */}
            <motion.div
              className="absolute bottom-4 left-1/2 -translate-x-1/2 w-10 h-10 flex items-center justify-center"
              animate={{
                scale: isOpen ? 0 : 1,
                rotate: isOpen ? 180 : 0,
              }}
              transition={{ duration: 0.3, delay: isOpen ? 0 : 0.3 }}
            >
              <motion.div
                className="w-full h-full bg-gradient-to-br from-romantic-pink to-romantic-pinkDark rounded-full flex items-center justify-center shadow-glow-pink"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Heart className="w-6 h-6 text-white" />
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Envelope front decoration */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.div
              className="text-center px-6"
              animate={{ opacity: isOpen ? 0 : 1 }}
              transition={{ duration: 0.2 }}
            >
              <motion.p className="font-handwriting text-2xl md:text-3xl text-romantic-pink mb-2">
                Для {recipientName}
              </motion.p>
              <motion.p className="text-romantic-textLight text-sm">
                от {senderName} 💕
              </motion.p>
            </motion.div>
          </div>
        </motion.div>

        {/* Wax seal on back */}
        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 flex items-center justify-center"
          animate={{ opacity: isOpen ? 0 : 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="w-full h-full bg-gradient-to-br from-romantic-pink to-romantic-pinkDark rounded-full flex items-center justify-center shadow-glow-pink">
            <Heart className="w-7 h-7 text-white" />
          </div>
        </motion.div>
      </motion.div>

      {/* Letter flying out */}
      <AnimatePresence>
        {showLetter && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 50, rotateX: 90 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -50 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 max-w-[90vw] z-10"
          >
            <motion.div
              className="bg-white rounded-2xl shadow-glow p-8 border border-romantic-pink/10 relative overflow-hidden"
              animate={{
                boxShadow: [
                  '0 10px 40px -10px rgba(252, 137, 172, 0.2)',
                  '0 20px 60px -10px rgba(252, 137, 172, 0.3)',
                  '0 10px 40px -10px rgba(252, 137, 172, 0.2)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Decorative elements */}
              <div className="absolute top-4 right-4 text-3xl animate-float">💕</div>
              <div className="absolute bottom-4 left-4 text-2xl animate-float" style={{ animationDelay: '1s' }}>✨</div>

              <div className="relative z-10 text-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0, rotate: -180 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ delay: 0.3, type: 'spring', stiffness: 200, damping: 15 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-romantic-pink to-romantic-pinkDark text-white mb-4 shadow-glow-pink"
                >
                  <Mail className="w-8 h-8" />
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="font-display text-2xl md:text-3xl font-bold gradient-text mb-2"
                >
                  Приглашение открыто!
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="text-romantic-textLight mb-6"
                >
                  Нажми кнопку «Принять», чтобы продолжить волшебство ✨
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex items-center justify-center gap-2 text-sm text-romantic-pink"
                >
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span>Коснись конверта или нажми Enter</span>
                  <Sparkles className="w-4 h-4 animate-pulse" style={{ animationDelay: '0.5s' }} />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tap hint */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: isOpen ? 0 : 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="mt-8 text-center"
      >
        <motion.p className="text-romantic-textLight text-sm flex items-center justify-center gap-2">
          <motion.kbd className="px-2 py-1 bg-romantic-cream/50 rounded-lg text-romantic-pink font-mono text-xs">
            Enter
          </motion.kbd>
          <span>или коснись конверта</span>
          <motion.div
            className="w-4 h-4 text-romantic-pink"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            👆
          </motion.div>
        </motion.p>
      </motion.div>
    </div>
  );
});

EnvelopeAnimation.displayName = 'EnvelopeAnimation';

export default EnvelopeAnimation;