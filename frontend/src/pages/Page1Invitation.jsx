import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart, Mail, Sparkles, ArrowRight, X, Check } from 'lucide-react';
import { useInvitationStore } from '../stores/invitationStore';
import RunawayButton from '../components/RunawayButton';
import EnvelopeAnimation from '../components/EnvelopeAnimation';
import { bindOwnerPush, prepareWebPushSubscription } from '../utils/ownerPush';

export default function Page1Invitation() {
  const navigate = useNavigate();
  const { invitation, setInvitation, setCurrentStep, connectSocket, reset } = useInvitationStore();
  const [isCreating, setIsCreating] = useState(false);
  const [showEnvelope, setShowEnvelope] = useState(true);
  const [formData, setFormData] = useState({
    senderName: '',
    recipientName: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const envelopeRef = useRef(null);

  // If invitation exists, show it; otherwise show creation form
  const isViewMode = !!invitation;

  const validateForm = () => {
    const newErrors = {};
    if (!formData.senderName.trim()) newErrors.senderName = 'Введите ваше имя';
    if (!formData.recipientName.trim()) newErrors.recipientName = 'Введите имя получателя';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleCreateInvitation = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsCreating(true);
    try {
      let pushSubscription = null;
      try {
        pushSubscription = await prepareWebPushSubscription();
      } catch (pushError) {
        console.warn('Owner push setup is unavailable:', pushError);
      }

      const response = await fetch('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to create invitation');

      const data = await response.json();
      if (typeof data.ownerCredential !== 'string') {
        throw new Error('The server did not return the invitation owner credential');
      }
      try {
        await bindOwnerPush(data.invitation.id, data.ownerCredential, pushSubscription);
      } catch (pushError) {
        console.warn('Unable to bind owner push subscription:', pushError);
      }
      setInvitation(data.invitation);
      connectSocket(data.invitation.id);
      setShowEnvelope(false);

      // Navigate to invitation view
      navigate(`/invite/${data.invitation.id}`, { replace: true });
    } catch (error) {
      console.error('Error creating invitation:', error);
      alert('Не удалось создать приглашение. Попробуйте еще раз.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleAccept = () => {
    setCurrentStep(2);
    navigate(`/invite/${invitation.id}/step/2`, { replace: true });
  };

  const handleDecline = () => {
    // This is handled by RunawayButton - it just tracks the attempt
    // Actual decline would be a separate action
  };

  // In view mode, show the invitation content
  if (isViewMode) {
    return (
      <div className="page-container">
        <div className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={showEnvelope ? 'envelope' : 'content'}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="relative"
            >
              {showEnvelope ? (
                <EnvelopeAnimation
                  ref={envelopeRef}
                  onOpen={() => setShowEnvelope(false)}
                  senderName={invitation.senderName}
                  recipientName={invitation.recipientName}
                />
              ) : (
                <InvitationContent
                  invitation={invitation}
                  onAccept={handleAccept}
                  onDecline={handleDecline}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // Creation mode
  return (
    <div className="page-container">
      <div className="page-content">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="card-elevated max-w-md mx-auto"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-romantic-pink to-romantic-pinkDark text-white mb-6 shadow-glow-pink"
            >
              <Heart className="w-10 h-10" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-display text-3xl md:text-4xl font-bold gradient-text mb-2"
            >
              Создать приглашение
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-romantic-textLight"
            >
              Напишите волшебное приглашение для особенного человека
            </motion.p>
          </div>

          <form onSubmit={handleCreateInvitation} className="space-y-5">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <label htmlFor="senderName" className="label">
                Ваше имя <span className="text-romantic-pink">*</span>
              </label>
              <input
                id="senderName"
                type="text"
                className={`input ${errors.senderName ? 'border-red-400 focus:border-red-400' : ''}`}
                value={formData.senderName}
                onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                placeholder="Например: Алексей"
                autoComplete="given-name"
                disabled={isCreating}
              />
              {errors.senderName && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-red-500 mt-1 flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  {errors.senderName}
                </motion.p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.55 }}
            >
              <label htmlFor="recipientName" className="label">
                Имя получателя <span className="text-romantic-pink">*</span>
              </label>
              <input
                id="recipientName"
                type="text"
                className={`input ${errors.recipientName ? 'border-red-400 focus:border-red-400' : ''}`}
                value={formData.recipientName}
                onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                placeholder="Например: Мария"
                autoComplete="given-name"
                disabled={isCreating}
              />
              {errors.recipientName && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-red-500 mt-1 flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  {errors.recipientName}
                </motion.p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <label htmlFor="message" className="label">
                Сообщение (необязательно)
              </label>
              <textarea
                id="message"
                className="input min-h-[100px] resize-y"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Хочу пригласить тебя на свидание! ❤️"
                disabled={isCreating}
                rows={3}
              />
            </motion.div>

            <motion.button
              type="submit"
              disabled={isCreating}
              className="btn-primary w-full mt-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              {isCreating ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.div
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                  Создаем волшебство...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Mail className="w-5 h-5" />
                  Создать приглашение
                  <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </motion.button>
          </form>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-6 text-center text-sm text-romantic-textLight"
          >
            <Sparkles className="w-4 h-4 inline-block mr-1 text-romantic-pink" />
            Приглашение будет доступно по уникальной ссылке
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}

function InvitationContent({ invitation, onAccept, onDecline }) {
  return (
    <motion.div
      className="card-elevated text-center"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
        className="inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-gradient-to-br from-romantic-pink to-romantic-pinkDark text-white mb-6 shadow-glow-pink"
      >
        <Heart className="w-12 h-12" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="font-display text-3xl md:text-4xl font-bold gradient-text mb-3"
      >
        Приглашение для&nbsp;
        <span className="font-handwriting text-4xl md:text-5xl block mt-1">
          {invitation.recipientName}
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-romantic-textLight text-lg mb-8 px-4"
      >
        "{invitation.message}"
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-4"
      >
        <RunawayButton
          onClick={onDecline}
          className="btn-danger"
          text="Отклонить"
          icon={<X className="w-5 h-5" />}
          maxOffset={80}
        />

        <motion.button
          onClick={onAccept}
          className="btn-primary group min-w-[180px]"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="flex items-center justify-center gap-2">
            Принять
            <motion.span
              className="group-hover:translate-x-1 transition-transform"
            >
              <ArrowRight className="w-5 h-5" />
            </motion.span>
          </span>
        </motion.button>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-8 text-sm text-romantic-textLight"
      >
        От {invitation.senderName} с любовью 💕
      </motion.p>
    </motion.div>
  );
}