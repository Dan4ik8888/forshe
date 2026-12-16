import { motion } from 'framer-motion';

export default function LoadingScreen({ visible, message = 'Загрузка...' }) {
  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <div className="text-center">
        <motion.div
          className="relative w-24 h-24 mx-auto mb-6"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          {/* Outer ring */}
          <motion.svg
            className="absolute inset-0"
            animate={{
              pathLength: [0, 1, 0],
              pathOffset: [0, 0, 1]
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="#FC89AC"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="339"
            />
          </motion.svg>

          {/* Inner ring */}
          <motion.svg
            className="absolute inset-0"
            animate={{
              rotate: [0, -360],
              pathLength: [0, 1, 0],
              pathOffset: [0, 0, 1]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke="#9FE2BF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="301"
            />
          </motion.svg>

          {/* Center heart */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center text-4xl"
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 10, -10, 0]
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            💕
          </motion.div>
        </motion.div>

        <motion.p
          className="text-romantic-text font-medium text-lg"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {message}
        </motion.p>

        <motion.div
          className="mt-4 flex justify-center gap-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-romantic-pink"
              animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}