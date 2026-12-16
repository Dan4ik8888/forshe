import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, Calendar, MapPin, Clock, CheckCircle2, ArrowRight, Music, RefreshCw, Share2, Download } from 'lucide-react';

export default function CelebrationUI({
  invitation,
  responses,
  showDetails,
  notificationSent,
  formatDate,
  formatTime,
  onRestart,
}) {
  const recipientName = invitation?.recipientName || 'Она';
  const senderName = invitation?.senderName || 'Кто-то особенный';
  const locationName = responses.location?.name || 'Секретное место';
  const locationAddress = responses.location?.address || '';

  return (
    <>
      {/* Top bar */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="absolute top-0 left-0 right-0 z-20 px-4 py-4 flex items-center justify-between pointer-events-none"
      >
        <motion.div className="flex items-center gap-3" style={{ pointerEvents: 'auto' }}>
          <motion.button
            onClick={onRestart}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-xl border border-romantic-pink/20 text-romantic-pink shadow-soft"
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Начать заново"
          >
            <RefreshCw className="w-5 h-5" />
          </motion.button>
          <div className="hidden sm:block px-4 py-2 rounded-2xl bg-white/80 backdrop-blur-xl border border-romantic-pink/20">
            <p className="font-display text-lg font-bold gradient-text">
              Свидание запланировано! 💕
            </p>
          </div>
        </motion.div>

        <motion.div className="flex items-center gap-2" style={{ pointerEvents: 'auto' }}>
          <motion.button
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-xl border border-romantic-pink/20 text-romantic-pink shadow-soft"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Поделиться"
          >
            <Share2 className="w-5 h-5" />
          </motion.button>
          <motion.button
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-xl border border-romantic-pink/20 text-romantic-pink shadow-soft"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Скачать как изображение"
          >
            <Download className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Bottom details panel */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="absolute bottom-0 left-0 right-0 z-20 p-4 md:p-6 pointer-events-none"
          >
            <motion.div
              className="max-w-2xl mx-auto bg-white/90 backdrop-blur-2xl rounded-3xl border border-romantic-pink/20 shadow-glow p-6 md:p-8"
              style={{ pointerEvents: 'auto' }}
            >
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-center mb-6"
              >
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-romantic-pink to-romantic-mint text-white mb-4 shadow-glow"
                >
                  <CheckCircle2 className="w-8 h-8" />
                </motion.div>

                <motion.h2 className="font-display text-2xl md:text-3xl font-bold gradient-text mb-2">
                  Всё готово для волшебства! ✨
                </motion.h2>

                <motion.p className="text-romantic-textLight">
                  {recipientName} сказала «ДА»! {senderName} в небе от счастья 💖
                </motion.p>
              </motion.div>

              {/* Details grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
              >
                <DetailCard
                  icon={<Calendar className="w-6 h-6" />}
                  label="Дата"
                  value={formatDate(responses.dateTime)}
                  color="from-romantic-pink to-romantic-pinkDark"
                />
                <DetailCard
                  icon={<Clock className="w-6 h-6" />}
                  label="Время"
                  value={formatTime(responses.dateTime)}
                  color="from-romantic-cream to-romantic-pink"
                />
                <DetailCard
                  icon={<MapPin className="w-6 h-6" />}
                  label="Место"
                  value={locationName}
                  color="from-romantic-mint to-romantic-cream"
                  subtitle={locationAddress}
                />
              </motion.div>

              {/* Notification status */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className={`p-4 rounded-2xl flex items-center gap-3 ${
                  notificationSent
                    ? 'bg-gradient-to-r from-romantic-mint/20 to-romantic-cream/20 border border-romantic-mint/30'
                    : 'bg-gradient-to-r from-romantic-cream/20 to-romantic-pink/20 border border-romantic-pink/30'
                }`}
              >
                <motion.div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    notificationSent
                      ? 'bg-gradient-to-br from-romantic-mint to-romantic-cream'
                      : 'bg-gradient-to-br from-romantic-pink to-romantic-pinkDark'
                  }`}
                  animate={{ scale: notificationSent ? [1, 1.2, 1] : 1 }}
                  transition={{ duration: notificationSent ? 1.5 : 0, repeat: Infinity }}
                >
                  {notificationSent ? (
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  ) : (
                    <Sparkles className="w-6 h-6 text-white animate-pulse" />
                  )}
                </motion.div>
                <div>
                  <p className="font-medium text-romantic-text">
                    {notificationSent ? 'Уведомление отправлено! 📱' : 'Отправка уведомления...'}
                  </p>
                  <p className="text-sm text-romantic-textLight">
                    {senderName} получит пуш-уведомление на телефон
                  </p>
                </div>
              </motion.div>

              {/* Action buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-3 pt-4"
              >
                <motion.button
                  onClick={onRestart}
                  className="btn-secondary flex-1 group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <RefreshCw className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                  Создать новое приглашение
                </motion.button>
                <motion.button
                  className="btn-primary flex-1 group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="flex items-center justify-center gap-2">
                    Поделиться радостью
                    <Share2 className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </motion.button>
              </motion.div>

              {/* Romantic quote */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 1 }}
                className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-romantic-pink/5 to-romantic-mint/5 border border-romantic-pink/10"
              >
                <p className="font-handwriting text-lg text-center text-romantic-text/80 italic">
                  «Любовь — это не смотреть друг на друга, а смотреть в одном направлении.»
                </p>
                <p className="font-handwriting text-lg text-center text-romantic-text/80 italic mt-1">
                  — Антуан де Сент-Экзюпери
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating decorative elements */}
      <FloatingDecorations />
    </>
  );
}

function DetailCard({ icon, label, value, color, subtitle }) {
  return (
    <motion.div
      className="p-4 rounded-2xl border backdrop-blur-xl flex items-start gap-3"
      style={{
        background: `linear-gradient(135deg, ${color.replace('from-', '').replace('to-', '')}10, ${color.replace('from-', '').replace('to-', '')}05)`,
        borderColor: color.replace('from-', '').split(' ')[0] + '30',
      }}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-white flex-shrink-0"
        style={{ background: `linear-gradient(135deg, ${color})` }}
        animate={{ rotate: [0, 5, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        {icon}
      </motion.div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-romantic-pink uppercase tracking-wider">{label}</p>
        <p className="font-medium text-romantic-text truncate">{value}</p>
        {subtitle && (
          <p className="text-sm text-romantic-textLight truncate">{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
}

function FloatingDecorations() {
  const decorations = [
    { emoji: '💖', top: '10%', left: '5%', delay: 0, size: '2rem' },
    { emoji: '✨', top: '15%', right: '8%', delay: 0.5, size: '1.5rem' },
    { emoji: '💕', top: '25%', left: '3%', delay: 1, size: '1.8rem' },
    { emoji: '🌸', top: '30%', right: '5%', delay: 1.5, size: '1.5rem' },
    { emoji: '💫', bottom: '20%', left: '4%', delay: 2, size: '1.5rem' },
    { emoji: '⭐', bottom: '15%', right: '6%', delay: 2.5, size: '1.5rem' },
    { emoji: '🦋', top: '40%', left: '2%', delay: 0.8, size: '1.8rem' },
    { emoji: '🌈', bottom: '25%', right: '4%', delay: 1.2, size: '1.8rem' },
  ];

  return (
    <>
      {decorations.map((dec, i) => (
        <motion.span
          key={i}
          className="fixed pointer-events-none z-10 select-none"
          style={{
            top: dec.top,
            bottom: dec.bottom,
            left: dec.left,
            right: dec.right,
            fontSize: dec.size,
            filter: 'drop-shadow(0 4px 12px rgba(252, 137, 172, 0.3))',
          }}
          initial={{ opacity: 0, scale: 0, y: 50 }}
          animate={{ opacity: 0.8, scale: 1, y: 0 }}
          transition={{ delay: dec.delay + 1, duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {dec.emoji}
        </motion.span>
      ))}
    </>
  );
}