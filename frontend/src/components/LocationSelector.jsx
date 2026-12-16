import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Heart, Sparkles, Plus, ChevronDown, ChevronUp, Check } from 'lucide-react';

const TYPE_LABELS = {
  park: 'Парк',
  rooftop: 'Крыша',
  waterfront: 'Набережная',
  cinema: 'Кино',
  workshop: 'Мастер-класс',
  boat: 'Лодка',
  restaurant: 'Ресторан',
  cafe: 'Кафе',
  museum: 'Музей',
  custom: 'Своё место',
};

export default function LocationSelector({ locations, selectedLocation, onSelect }) {
  const [expandedCategories, setExpandedCategories] = useState({
    romantic: true,
    other: false,
  });

  const romanticLocations = locations.filter(l => l.romantic && l.id !== 'custom');
  const otherLocations = locations.filter(l => !l.romantic && l.id !== 'custom');
  const customLocation = locations.find(l => l.id === 'custom');

  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const renderLocationCard = (location, index, category) => (
    <motion.button
      key={location.id}
      onClick={() => onSelect(location)}
      className={`relative group p-4 rounded-2xl transition-all duration-300 flex items-center gap-4 ${
        selectedLocation?.id === location.id
          ? 'bg-gradient-to-r from-romantic-pink/10 to-romantic-mint/10 border-2 border-romantic-pink/30 shadow-soft'
          : 'bg-white/50 border-2 border-romantic-pink/10 hover:border-romantic-pink/30 hover:bg-romantic-pink/5 hover:shadow-soft'
      }`}
      whileHover={{ x: 4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      layout
    >
      <motion.div
        className="relative w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
        animate={{ rotate: selectedLocation?.id === location.id ? 360 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="text-2xl">{location.icon}</span>
        {location.romantic && (
          <motion.div
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-br from-romantic-pink to-romantic-mint flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 400, damping: 25 }}
          >
            <Heart className="w-3 h-3 text-white" />
          </motion.div>
        )}
      </motion.div>

      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center gap-2 mb-1">
          <motion.span
            className="font-medium text-romantic-text"
            animate={{ color: selectedLocation?.id === location.id ? '#FC89AC' : '#2D2D2D' }}
          >
            {location.name}
          </motion.span>
          {location.romantic && (
            <motion.span className="px-2 py-0.5 rounded-full text-xs bg-romantic-pink/10 text-romantic-pink font-medium">
              Романтичное
            </motion.span>
          )}
        </div>
        {location.address && (
          <motion.p className="text-sm text-romantic-textLight flex items-center gap-1 truncate">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            {location.address}
          </motion.p>
        )}
      </div>

      <AnimatePresence>
        {selectedLocation?.id === location.id && (
          <motion.div
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0, rotate: 180 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-romantic-pink to-romantic-mint flex items-center justify-center text-white shadow-glow-pink"
          >
            <Check className="w-5 h-5" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );

  const renderCategory = (category, locations, title, icon, index) => {
    const isExpanded = expandedCategories[category];
    const count = locations.length;

    if (count === 0) return null;

    return (
      <motion.div key={category} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
        <button
          onClick={() => toggleCategory(category)}
          className="w-full flex items-center justify-between px-2 py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{icon}</span>
            <div>
              <p className="font-medium text-romantic-text">{title}</p>
              <p className="text-sm text-romantic-textLight">{count} вариантов</p>
            </div>
          </div>
          <motion.div
            className="w-8 h-8 rounded-xl bg-romantic-cream/50 flex items-center justify-center text-romantic-pink"
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <ChevronDown className="w-5 h-5" />
          </motion.div>
        </button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-2 space-y-2 overflow-hidden"
            >
              {locations.map((loc, i) => renderLocationCard(loc, i, category))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <div className="space-y-4">
      {renderCategory('romantic', romanticLocations, 'Романтичные места', '💖', 0)}
      {renderCategory('other', otherLocations, 'Другие места', '✨', 1)}

      {customLocation && (
        <motion.button
          onClick={() => onSelect(customLocation)}
          className="w-full relative group p-4 rounded-2xl bg-gradient-to-r from-romantic-cream to-romantic-pink/20 border-2 border-romantic-pink/30 flex items-center gap-4 overflow-hidden"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <motion.div className="relative w-14 h-14 rounded-xl bg-white/50 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">{customLocation.icon}</span>
            <motion.div
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-romantic-pink to-romantic-mint opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </motion.div>

          <div className="flex-1 text-left">
            <p className="font-medium text-romantic-text">{customLocation.name}</p>
            <p className="text-sm text-romantic-textLight flex items-center gap-1">
              <Plus className="w-3 h-3" />
              Ввести своё место
            </p>
          </div>

          <motion.div
            className="w-10 h-10 rounded-xl bg-white/50 flex items-center justify-center text-romantic-pink"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Plus className="w-6 h-6" />
          </motion.div>
        </motion.button>
      )}
    </div>
  );
}