import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Heart, Star, CheckCircle2 } from 'lucide-react';

export default function AddCustomItemModal({ isOpen, onClose, onAdd }) {
  const [text, setText] = useState('');
  const [required, setRequired] = useState(false);
  const [suggestions, setSuggestions] = useState([
    'Принести уютное плед для прогулки 🧣',
    'Подготовить плейлист с любимыми песнями 🎵',
    'Заказать любимый десерт заранее 🍰',
    'Надеть то самое платье/рубашку 👗',
    'Прихватить термос с горячим какао ☕',
    'Подготовить маленький сюприз 🎁',
  ]);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setText('');
      setRequired(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text.trim(), required);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setText(suggestion);
    inputRef.current?.focus();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-glow overflow-hidden border border-romantic-pink/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative px-6 py-4 bg-gradient-to-r from-romantic-pink to-romantic-pinkDark">
              <motion.h2
                id="modal-title"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-white font-display text-xl font-bold flex items-center gap-2"
              >
                <Sparkles className="w-6 h-6" />
                Новый пункт
              </motion.h2>

              <motion.button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                aria-label="Закрыть"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <label htmlFor="custom-item" className="label">
                  Твой пункт <Sparkles className="w-4 h-4 inline text-romantic-pink" />
                </label>
                <input
                  ref={inputRef}
                  id="custom-item"
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="input text-lg"
                  placeholder="Например: Принести термос с какао ☕"
                  autoComplete="off"
                  maxLength={100}
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm text-romantic-textLight">
                    {text.length}/100
                  </span>
                  <motion.div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-romantic-pink/50" />
                    <Star className="w-4 h-4 text-romantic-mint/50" />
                    <Sparkles className="w-4 h-4 text-romantic-cream/50" />
                  </motion.div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <label className="label">Или выбери идею:</label>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((suggestion, i) => (
                    <motion.button
                      key={i}
                      type="button"
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="px-3 py-2 rounded-xl bg-romantic-cream/50 border border-romantic-pink/10 hover:border-romantic-pink/30 hover:bg-romantic-pink/10 text-sm text-romantic-text transition-all"
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + i * 0.05 }}
                    >
                      {suggestion}
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-between p-4 rounded-2xl bg-romantic-cream/30 border border-romantic-pink/10"
              >
                <div className="flex items-center gap-3">
                  <motion.div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      required
                        ? 'bg-gradient-to-br from-romantic-pink to-romantic-mint'
                        : 'bg-white border border-romantic-pink/20'
                    }`}
                    whileTap={{ scale: 0.9 }}
                  >
                    <CheckCircle2 className={`w-5 h-5 ${required ? 'text-white' : 'text-romantic-pink'}`} />
                  </motion.div>
                  <div>
                    <p className="font-medium text-romantic-text">Обязательный пункт</p>
                    <p className="text-sm text-romantic-textLight">
                      {required
                        ? 'Нужно обязательно выполнить для продолжения'
                        : 'Можно пропустить, но лучше сделать!'}
                    </p>
                  </div>
                </div>
                <motion.button
                  type="button"
                  onClick={() => setRequired(!required)}
                  className={`relative w-14 h-8 rounded-full transition-colors ${
                    required
                      ? 'bg-gradient-to-r from-romantic-pink to-romantic-mint'
                      : 'bg-romantic-pink/20'
                  }`}
                  whileTap={{ scale: 0.9 }}
                  aria-pressed={required}
                >
                  <motion.span
                    className="absolute top-1 bottom-1 w-6 rounded-full bg-white shadow-soft"
                    animate={{ x: required ? 24 : 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  />
                </motion.button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="flex gap-3 pt-2"
              >
                <motion.button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary flex-1"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Отмена
                </motion.button>
                <motion.button
                  type="submit"
                  disabled={!text.trim()}
                  className="btn-primary flex-1 group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="flex items-center justify-center gap-2">
                    Добавить
                    <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  </span>
                </motion.button>
              </motion.div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}