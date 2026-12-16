import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Check, CheckCircle2, Circle, Sparkles, Heart, ArrowRight, Plus, Edit2, Trash2 } from 'lucide-react';
import { useInvitationStore } from '../stores/invitationStore';
import ChecklistItem from '../components/ChecklistItem';
import AddCustomItemModal from '../components/AddCustomItemModal';

export default function Page2Checklist() {
  const navigate = useNavigate();
  const {
    invitation,
    checklistItems,
    responses,
    toggleChecklistItem,
    isChecklistComplete,
    setCurrentStep,
    updateInvitationStep,
  } = useInvitationStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [customItems, setCustomItems] = useState([]);
  const [editingItemId, setEditingItemId] = useState(null);
  const [editText, setEditText] = useState('');
  const containerRef = useRef(null);

  const allItems = [...checklistItems, ...customItems];
  const requiredItems = allItems.filter(item => item.required);
  const completedRequired = requiredItems.filter(item => responses.checklist?.[item.id]).length;
  const totalRequired = requiredItems.length;
  const isComplete = isChecklistComplete();

  const handleAddCustomItem = (text, required = false) => {
    const newItem = {
      id: `custom-${Date.now()}`,
      text,
      required,
      custom: true,
    };
    setCustomItems(prev => [...prev, newItem]);
    setShowAddModal(false);
  };

  const handleEditItem = (item) => {
    setEditingItemId(item.id);
    setEditText(item.text);
  };

  const handleSaveEdit = () => {
    if (!editingItemId || !editText.trim()) return;
    setCustomItems(prev => prev.map(item =>
      item.id === editingItemId ? { ...item, text: editText.trim() } : item
    ));
    setEditingItemId(null);
    setEditText('');
  };

  const handleDeleteItem = (itemId) => {
    setCustomItems(prev => prev.filter(item => item.id !== itemId));
    if (editingItemId === itemId) {
      setEditingItemId(null);
      setEditText('');
    }
  };

  const handleContinue = async () => {
    if (!isComplete) return;
    setCurrentStep(3);
    if (invitation) {
      await updateInvitationStep(invitation.id, 3, responses);
    }
    navigate(`/invite/${invitation.id}/step/3`, { replace: true });
  };

  // Scroll animation trigger
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    const elements = containerRef.current?.querySelectorAll('.checklist-item');
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="page-container">
      <div className="page-content">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="card-elevated"
        >
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center mb-8"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-romantic-mint to-romantic-mintDark text-white mb-4 shadow-glow-mint"
            >
              <Check className="w-8 h-8" />
            </motion.div>

            <motion.h1 className="font-display text-3xl md:text-4xl font-bold gradient-text mb-2">
              Чек-лист для идеального свидания
            </motion.h1>

            <motion.p className="text-romantic-textLight">
              Отметь все пункты, чтобы продолжить 💖
            </motion.p>

            {/* Progress ring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-6 flex items-center justify-center gap-4"
            >
              <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#FC89AC"
                  strokeWidth="8"
                  strokeDasharray="283"
                  strokeDashoffset={`${283 * (1 - completedRequired / Math.max(totalRequired, 1))}`}
                  strokeLinecap="round"
                  className="transition-all duration-500 ease-out"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#FFEDA8"
                  strokeWidth="4"
                  strokeDasharray="283"
                  strokeLinecap="round"
                  opacity="0.3"
                />
              </svg>
              <div className="text-center">
                <motion.span
                  key={completedRequired}
                  className="font-display text-3xl font-bold gradient-text"
                >
                  {completedRequired}/{totalRequired}
                </motion.span>
                <motion.p className="text-sm text-romantic-textLight">Обязательных пунктов</motion.p>
              </div>
            </motion.div>
          </motion.div>

          {/* Checklist */}
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-3 max-h-[60vh] overflow-y-auto pr-2"
          >
            {allItems.map((item, index) => (
              <ChecklistItem
                key={item.id}
                item={item}
                index={index}
                checked={responses.checklist?.[item.id] || false}
                onToggle={() => toggleChecklistItem(item.id)}
                onEdit={item.custom ? () => handleEditItem(item) : undefined}
                onDelete={item.custom ? () => handleDeleteItem(item.id) : undefined}
                isEditing={editingItemId === item.id}
                editText={editText}
                onEditChange={setEditText}
                onSaveEdit={handleSaveEdit}
              />
            ))}
          </motion.div>

          {/* Add custom item button */}
          <motion.button
            onClick={() => setShowAddModal(true)}
            className="btn-secondary w-full mt-6 group"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
            Добавить свой пункт
            <Sparkles className="w-5 h-5 animate-pulse" />
          </motion.button>

          {/* Continue button */}
          <motion.button
            onClick={handleContinue}
            disabled={!isComplete}
            className="btn-primary w-full mt-4 group"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <span className="flex items-center justify-center gap-2">
              {isComplete ? (
                <>
                  Продолжить
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Отметь все обязательные пункты ({completedRequired}/{totalRequired})
                </>
              )}
            </span>
          </motion.button>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-4 text-center text-sm text-romantic-textLight"
          >
            {invitation?.senderName} ждёт твоего решения 💕
          </motion.p>
        </motion.div>

        {/* Add Custom Item Modal */}
        <AddCustomItemModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddCustomItem}
        />
      </div>
    </div>
  );
}