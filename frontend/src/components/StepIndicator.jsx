import { motion } from 'framer-motion';

export default function StepIndicator({ currentStep, totalSteps = 4 }) {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);

  const stepLabels = {
    1: 'Приглашение',
    2: 'Чек-лист',
    3: 'Дата и место',
    4: 'Волшебство',
  };

  return (
    <nav
      className="step-indicator px-4"
      aria-label="Прогресс приглашения"
      role="progressbar"
      aria-valuenow={currentStep}
      aria-valuemin={1}
      aria-valuemax={totalSteps}
    >
      {steps.map((step, index) => (
        <motion.div
          key={step}
          layout
          className="flex items-center"
        >
          <motion.div
            className={
              step < currentStep
                ? 'step-dot-completed'
                : step === currentStep
                ? 'step-dot-active'
                : 'step-dot-inactive'
            }
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: index * 0.1, type: 'spring', stiffness: 300, damping: 20 }}
            aria-current={step === currentStep ? 'step' : undefined}
          >
            {step < currentStep && (
              <motion.span
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 400, damping: 25 }}
                className="text-white text-xs"
              >
                ✓
              </motion.span>
            )}
          </motion.div>

          {index < steps.length - 1 && (
            <motion.div
              className={
                step < currentStep ? 'step-line-completed' : 'step-line'
              }
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: index * 0.1 + 0.05, originX: 0 }}
              style={{ transformOrigin: 'left center' }}
            />
          )}

          {/* Step label on mobile */}
          <motion.span
            className="hidden sm:block absolute -top-10 left-1/2 -translate-x-1/2 text-xs font-medium text-romantic-textLight white-space-nowrap"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: step <= currentStep ? 1 : 0.4, y: 0 }}
          >
            {stepLabels[step]}
          </motion.span>
        </motion.div>
      ))}
    </nav>
  );
}