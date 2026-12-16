import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Sparkles, Heart, ArrowRight, ChevronDown, ChevronUp, Plus, Edit2 } from 'lucide-react';
import { useInvitationStore } from '../stores/invitationStore';
import IOSDateTimePicker from '../components/IOSDateTimePicker';
import LocationSelector from '../components/LocationSelector';
import CustomLocationModal from '../components/CustomLocationModal';

export default function Page3DateTimeLocation() {
  const navigate = useNavigate();
  const {
    invitation,
    responses,
    locations,
    setDateTime,
    setLocation,
    setCustomLocation,
    setCurrentStep,
    updateInvitationStep,
    canProceedFromStep3,
  } = useInvitationStore();

  const [showCustomLocationModal, setShowCustomLocationModal] = useState(false);
  const [selectedDateTime, setSelectedDateTime] = useState(responses.dateTime || null);
  const [selectedLocation, setSelectedLocationState] = useState(responses.location || null);
  const [customLocationText, setCustomLocationText] = useState(responses.customLocation || '');

  const handleLocationSelect = (location) => {
    if (location.id === 'custom') {
      setShowCustomLocationModal(true);
    } else {
      setSelectedLocationState(location);
      setLocation(location);
      setCustomLocationText('');
    }
  };

  const handleCustomLocationSubmit = (address) => {
    const customLocation = {
      id: 'custom',
      name: 'Собственное место',
      type: 'custom',
      icon: '✨',
      romantic: true,
      address,
      custom: true,
    };
    setSelectedLocationState(customLocation);
    setLocation(customLocation);
    setCustomLocation(address);
    setShowCustomLocationModal(false);
  };

  const handleDateTimeChange = (dateTime) => {
    setSelectedDateTime(dateTime);
    setDateTime(dateTime);
  };

  const handleContinue = async () => {
    if (!canProceedFromStep3()) return;
    setCurrentStep(4);
    if (invitation) {
      await updateInvitationStep(invitation.id, 4, responses);
    }
    navigate(`/invite/${invitation.id}/step/4`, { replace: true });
  };

  // Format date for display
  const formatDate = (dateTime) => {
    if (!dateTime) return '';
    const date = new Date(dateTime);
    return date.toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  };

  const formatTime = (dateTime) => {
    if (!dateTime) return '';
    const date = new Date(dateTime);
    return date.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isComplete = canProceedFromStep3();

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
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-romantic-cream to-romantic-pink text-white mb-4 shadow-glow"
            >
              <Calendar className="w-8 h-8" />
            </motion.div>

            <motion.h1 className="font-display text-3xl md:text-4xl font-bold gradient-text mb-2">
              Когда и где встретимся?
            </motion.h1>

            <motion.p className="text-romantic-textLight">
              Выбери идеальное время и место для нашего свидания 💖
            </motion.p>
          </motion.div>

          {/* Date & Time Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex items-center gap-2 text-romantic-pink font-medium mb-4">
              <Calendar className="w-5 h-5" />
              <span>Дата и время</span>
            </div>

            <IOSDateTimePicker
              selectedDateTime={selectedDateTime}
              onChange={handleDateTimeChange}
              minDate={new Date()}
              maxDate={new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)} // 90 days
            />

            {selectedDateTime && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-romantic-cream/50 to-romantic-mint/50 border border-romantic-pink/20 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/70 flex items-center justify-center shadow-soft">
                    <Calendar className="w-6 h-6 text-romantic-pink" />
                  </div>
                  <div>
                    <p className="font-medium text-romantic-text">{formatDate(selectedDateTime)}</p>
                    <p className="text-sm text-romantic-textLight flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatTime(selectedDateTime)}
                    </p>
                  </div>
                </div>
                <Sparkles className="w-6 h-6 text-romantic-pink animate-pulse" />
              </motion.div>
            )}
          </motion.div>

          {/* Location Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <div className="flex items-center gap-2 text-romantic-pink font-medium mb-4">
              <MapPin className="w-5 h-5" />
              <span>Место встречи</span>
            </div>

            <LocationSelector
              locations={locations}
              selectedLocation={selectedLocation}
              onSelect={handleLocationSelect}
            />

            {selectedLocation && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-romantic-cream/50 to-romantic-mint/50 border border-romantic-pink/20 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/70 flex items-center justify-center shadow-soft">
                    <span className="text-2xl">{selectedLocation.icon}</span>
                  </div>
                  <div>
                    <p className="font-medium text-romantic-text">{selectedLocation.name}</p>
                    {selectedLocation.address && (
                      <p className="text-sm text-romantic-textLight flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {selectedLocation.address}
                      </p>
                    )}
                  </div>
                </div>
                <Sparkles className="w-6 h-6 text-romantic-mint animate-pulse" />
              </motion.div>
            )}
          </motion.div>

          {/* Continue button */}
          <motion.button
            onClick={handleContinue}
            disabled={!isComplete}
            className="btn-primary w-full group"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <span className="flex items-center justify-center gap-2">
              {isComplete ? (
                <>
                  Перейти к волшебству ✨
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              ) : (
                <>
                  <Calendar className="w-5 h-5" />
                  Выбери дату, время и место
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
            {invitation?.senderName} уже считает дни 💕
          </motion.p>
        </motion.div>

        {/* Custom Location Modal */}
        <CustomLocationModal
          isOpen={showCustomLocationModal}
          onClose={() => setShowCustomLocationModal(false)}
          onSubmit={handleCustomLocationSubmit}
          initialValue={customLocationText}
        />
      </div>
    </div>
  );
}