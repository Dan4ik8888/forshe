import { motion, AnimatePresence } from 'framer-motion';
import { Check, CheckCircle2, Circle, Edit2, Trash2, Star, Heart, Sparkles } from 'lucide-react';

const ITEM_ICONS = {
  '1': Heart,
  '2': Sparkles,
  '3': Star,
  '4': CheckCircle2,
  'default': CheckCircle2,
};

export default function ChecklistItem({
  item,
  index,
  checked,
  onToggle,
  onEdit,
  onDelete,
  isEditing,
  editText,
  onEditChange,
  onSaveEdit,
}) {
  const Icon = ITEM_ICONS[item.id] || ITEM_ICONS.default;
  const isRequired = item.required;
  const isCustom = item.custom;

  return (
    <motion.li
      className="checklist-item relative"
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      layout
    >
      <AnimatePresence mode="wait">
        {!isEditing ? (
          <motion.button
            onClick={onToggle}
            className={`w-full px-4 py-4 rounded-2xl transition-all duration-300 flex items-center gap-4 group ${
              checked
                ? 'bg-gradient-to-r from-romantic-pink/10 to-romantic-mint/10 border-2 border-romantic-pink/30 shadow-soft'
                : 'bg-white/50 border-2 border-romantic-pink/10 hover:border-romantic-pink/30 hover:bg-romantic-pink/5 hover:shadow-soft'
            }`}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            aria-pressed={checked}
            aria-label={`${checked ? 'Отменить' : 'Отметить'} ${item.text}`}
          >
            {/* Checkbox */}
            <motion.div
              className="relative flex-shrink-0"
              style={{ width: '28px', height: '28px' }}
            >
              <AnimatePresence mode="wait">
                {checked ? (
                  <motion.div
                    key="checked"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-br from-romantic-pink to-romantic-mint flex items-center justify-center shadow-glow-pink"
                  >
                    <Check className="w-5 h-5 text-white" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="unchecked"
                    initial={{ scale: 1 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute inset-0 rounded-xl border-2 border-romantic-pink/30 bg-white/50 flex items-center justify-center"
                  >
                    {isRequired && (
                      <motion.span
                        className="text-romantic-pink text-xs font-bold"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        *
                      </motion.span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Ripple effect on click */}
              <motion.span
                className="absolute inset-0 rounded-xl bg-romantic-pink/20"
                initial={{ scale: 0, opacity: 0.5 }}
                animate={{ scale: checked ? 1.5 : 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </motion.div>

            {/* Icon */}
            <motion.div
              className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-romantic-cream to-romantic-pink/20 flex items-center justify-center"
              animate={{ rotate: checked ? 360 : 0, scale: checked ? 1.1 : 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <Icon className={`w-6 h-6 ${checked ? 'text-romantic-pink' : 'text-romantic-textLight'}`} />
            </motion.div>

            {/* Text */}
            <motion.div
              className="flex-1 text-left min-w-0"
              animate={{ x: checked ? 8 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.p
                className={`font-medium ${checked ? 'text-romantic-text line-through' : 'text-romantic-text'}`}
              >
                {item.text}
              </motion.p>
              {isRequired && (
                <motion.span
                  className="text-xs text-romantic-pink font-medium flex items-center gap-1"
                  animate={{ opacity: checked ? 0.5 : 1 }}
                >
                  <Star className="w-3 h-3 fill-current" />
                  Обязательно
                </motion.span>
              )}
              {isCustom && !isRequired && (
                <motion.span className="text-xs text-romantic-textLight flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Добавлено тобой
                </motion.span>
              )}
            </motion.div>

            {/* Actions for custom items */}
            {isCustom && (
              <motion.div
                className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                {onEdit && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(); }}
                    className="p-2 rounded-xl text-romantic-textLight hover:text-romantic-pink hover:bg-romantic-pink/10 transition-colors"
                    aria-label="Редактировать"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    className="p-2 rounded-xl text-romantic-textLight hover:text-red-400 hover:bg-red-50 transition-colors"
                    aria-label="Удалить"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </motion.div>
            )}

            {/* Checkmark animation when checked */}
            <AnimatePresence>
              {checked && (
                <motion.div
                  key="checkmark"
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 1, opacity: 0 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="absolute right-4 text-3xl text-romantic-mint pointer-events-none"
                >
                  ✓
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        ) : (
          // Editing mode
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="w-full px-4 py-3 rounded-2xl bg-romantic-cream/50 border-2 border-romantic-pink/30 flex items-center gap-3"
          >
            <input
              type="text"
              value={editText}
              onChange={(e) => onEditChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSaveEdit()}
              onBlur={onSaveEdit}
              autoFocus
              className="flex-1 bg-transparent border-none outline-none text-romantic-text placeholder-romantic-textLight text-lg"
              placeholder="Твой пункт..."
            />
            <motion.button
              onClick={onSaveEdit}
              className="p-2 rounded-xl bg-romantic-pink text-white hover:bg-romantic-pinkDark transition-colors"
              whileTap={{ scale: 0.9 }}
              aria-label="Сохранить"
            >
              <Check className="w-5 h-5" />
            </motion.button>
            <motion.button
              onClick={() => onEditChange('')}
              className="p-2 rounded-xl text-romantic-textLight hover:text-red-400 hover:bg-red-50 transition-colors"
              whileTap={{ scale: 0.9 }}
              aria-label="Отмена"
            >
              <Trash2 className="w-5 h-5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}