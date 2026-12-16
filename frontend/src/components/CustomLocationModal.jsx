import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Sparkles, Heart, Star, Search, Navigation } from 'lucide-react';

export default function CustomLocationModal({ isOpen, onClose, onSubmit, initialValue = '' }) {
  const [text, setText] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setText(initialValue);
      setShowSuggestions(true);
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setShowSuggestions(false);
    }
  }, [isOpen, initialValue]);

  // Mock suggestions - in real app, use Google Places API or similar
  const defaultSuggestions = [
    { name: 'Парк Горького', address: 'Крымский вал, 9, Москва', icon: '🌳', type: 'park' },
    { name: 'Зарядье', address: 'Варварка, 6/1, Москва', icon: '🏞️', type: 'park' },
    { name: 'Ресторан "Вуаль"', address: 'Большая Никитская, 19, Москва', icon: '🍽️', type: 'restaurant' },
    { name: 'Крыша O2 Lounge', address: 'Тверская, 18, Москва', icon: '🌆', type: 'rooftop' },
    { name: 'Набережная реки Москвы', address: 'Берег реки Москвы', icon: '🌊', type: 'waterfront' },
    { name: 'Парк "Сокольники"', address: 'Сокольнический вал, 1/1, Москва', icon: '🌲', type: 'park' },
    { name: 'Кафе "Пушкин"', address: 'Тверской бульвар, 26А, Москва', icon: '☕', type: 'cafe' },
    { name: 'Музей современного искусства "Гараж"', address: 'Крымский вал, 9, Москва', icon: '🎨', type: 'museum' },
  ];

  useEffect(() => {
    if (text.length > 1) {
      const filtered = defaultSuggestions.filter(s =>
        s.name.toLowerCase().includes(text.toLowerCase()) ||
        s.address.toLowerCase().includes(text.toLowerCase())
      );
      setSuggestions(filtered);
    } else {
      setSuggestions(defaultSuggestions);
    }
  }, [text]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      onSubmit(text.trim());
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setText(`${suggestion.name}, ${suggestion.address}`);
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
          aria-labelledby="custom-location-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-glow overflow-hidden border border-romantic-pink/10 max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative px-6 py-4 bg-gradient-to-r from-romantic-pink to-romantic-pinkDark flex-shrink-0">
              <motion.h2
                id="custom-location-title"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-white font-display text-xl font-bold flex items-center gap-2"
              >
                <MapPin className="w-6 h-6" />
                Своё место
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

            <form onSubmit={handleSubmit} className="p-6 flex-1 overflow-y-auto space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <label htmlFor="custom-location" className="label">
                  Адрес или название места <MapPin className="w-4 h-4 inline text-romantic-pink" />
                </label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    id="custom-location"
                    type="text"
                    value={text}
                    onChange={(e) => { setText(e.target.value); setShowSuggestions(true); }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    className="input text-lg pr-12"
                    placeholder="Например: Ресторан на крыше О2, Тверская 18"
                    autoComplete="off"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-romantic-pink/50">
                    <Search className="w-5 h-5" />
                    <Navigation className="w-5 h-5" />
                  </div>
                </div>
              </motion.div>

              {showSuggestions && suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="space-y-2 max-h-60 overflow-y-auto"
                >
                  <p className="text-sm text-romantic-pink font-medium flex items-center gap-1">
                    <Sparkles className="w-4 h-4" />
                    Популярные места
                  </p>
                  {suggestions.map((suggestion, i) => (
                    <motion.button
                      key={suggestion.name}
                      type="button"
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full p-3 rounded-xl bg-romantic-cream/50 border border-romantic-pink/10 hover:border-romantic-pink/30 hover:bg-romantic-pink/10 text-left transition-all"
                      whileHover={{ x: 4, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + i * 0.03 }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{suggestion.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-romantic-text truncate">{suggestion.name}</p>
                          <p className="text-sm text-romantic-textLight truncate flex items-center gap-1">
                            <MapPin className="w-3 h-3 flex-shrink-0" />
                            {suggestion.address}
                          </p>
                        </div>
                        <Sparkles className="w-5 h-5 text-romantic-pink/50" />
                      </div>
                    </motion.button>
                  ))}
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-4 rounded-2xl bg-gradient-to-r from-romantic-cream/50 to-romantic-mint/50 border border-romantic-pink/20"
              >
                <p className="text-sm text-romantic-textLight flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Можно написать любое место — кафе, парк, кинотеатр или даже "у нас дома" 🏠
                </p>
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
                    Выбрать это место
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