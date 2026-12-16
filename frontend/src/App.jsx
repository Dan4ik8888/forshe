import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useInvitationStore } from './stores/invitationStore';
import Page1Invitation from './pages/Page1Invitation';
import Page2Checklist from './pages/Page2Checklist';
import Page3DateTimeLocation from './pages/Page3DateTimeLocation';
import Page4Celebration from './pages/Page4Celebration';
import LoadingScreen from './components/LoadingScreen';
import FloatingHearts from './components/FloatingHearts';
import StepIndicator from './components/StepIndicator';

function InvitationLayout({ currentStep }) {
  return (
    <>
      <StepIndicator currentStep={currentStep} totalSteps={4} />
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </>
  );
}

function App() {
  const { invitation, currentStep, fetchInvitation, reset } = useInvitationStore();

  // Handle URL params for invitation ID
  const invitationId = new URLSearchParams(window.location.search).get('invite') ||
                       window.location.pathname.split('/invite/')[1]?.split('/')[0];

  // Fetch invitation on mount or ID change
  React.useEffect(() => {
    if (invitationId) {
      fetchInvitation(invitationId).catch(() => {
        // If fetch fails, stay on page 1 for creating new invitation
      });
    }
  }, [invitationId, fetchInvitation]);

  const pageTransition = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
  };

  return (
    <div className="min-h-screen relative">
      <FloatingHearts count={15} />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          {...pageTransition}
          className="w-full"
        >
          <Routes>
            <Route path="/invite/:id" element={<InvitationLayout currentStep={currentStep} />}>
              <Route index element={<Page1Invitation />} />
              <Route path="step/2" element={<Page2Checklist />} />
              <Route path="step/3" element={<Page3DateTimeLocation />} />
              <Route path="step/4" element={<Page4Celebration />} />
            </Route>
            <Route path="/create" element={<Page1Invitation />} />
            <Route path="/" element={<Navigate to="/create" replace />} />
            <Route path="*" element={<Navigate to="/create" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>

      {invitation && (
        <LoadingScreen
          visible={useInvitationStore.getState().loading}
          message="Волшебство происходит..."
        />
      )}
    </div>
  );
}

export default App;