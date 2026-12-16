import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Text, Stars, sparkles } from '@react-three/drei';
import { Heart, Sparkles, Calendar, MapPin, Clock, CheckCircle2, ArrowRight, Music } from 'lucide-react';
import { useInvitationStore } from '../stores/invitationStore';
import CelebrationScene from '../components/CelebrationScene';
import CelebrationUI from '../components/CelebrationUI';
import ConfettiBurst from '../components/ConfettiBurst';

export default function Page4Celebration() {
  const { invitation, responses, setCurrentStep } = useInvitationStore();
  const [animationPhase, setAnimationPhase] = useState('intro'); // intro, main, finale
  const [showDetails, setShowDetails] = useState(false);
  const [notificationSent, setNotificationSent] = useState(false);
  const canvasRef = useRef(null);

  const formatDate = (dateTime) => {
    if (!dateTime) return '';
    return new Date(dateTime).toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  };

  const formatTime = (dateTime) => {
    if (!dateTime) return '';
    return new Date(dateTime).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Trigger notification on mount
  useEffect(() => {
    const sendNotification = async () => {
      try {
        await fetch('/api/notifications/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: '💕 Приглашение принято!',
            body: `${invitation?.recipientName || 'Она'} согласилась на свидание! ${formatDate(responses.dateTime)} в ${formatTime(responses.dateTime)}`,
            data: {
              invitationId: invitation?.id,
              type: 'invitation_accepted',
              dateTime: responses.dateTime,
              location: responses.location,
            },
          }),
        });
        setNotificationSent(true);
      } catch (error) {
        console.error('Failed to send notification:', error);
      }
    };

    // Delay to let animation start
    const timer = setTimeout(sendNotification, 1500);
    return () => clearTimeout(timer);
  }, [invitation, responses]);

  // Animation phase progression
  useEffect(() => {
    const phases = ['intro', 'main', 'finale'];
    let currentIndex = 0;

    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % phases.length;
      setAnimationPhase(phases[currentIndex]);
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  // Show details after animation settles
  useEffect(() => {
    const timer = setTimeout(() => setShowDetails(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="page-container relative overflow-hidden">
      {/* Full-screen Three.js Canvas */}
      <div className="absolute inset-0 z-0" ref={canvasRef}>
        <Canvas
          camera={{ position: [0, 0, 50], fov: 60 }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
          style={{ width: '100%', height: '100%', touchAction: 'none' }}
          onCreated={({ gl }) => {
            gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          }}
        >
          <color attach="background" args={['#FFFDF5']} />
          <fog attach="fog" args={['#FFFDF5', 30, 100]} />

          {/* Lighting */}
          <ambientLight intensity={0.6} color="#FFEDA8" />
          <directionalLight position={[10, 20, 10]} intensity={1.5} color="#FC89AC" />
          <directionalLight position={[-10, 10, -10]} intensity={1} color="#9FE2BF" />
          <pointLight position={[0, 5, 10]} intensity={2} color="#FC89AC" distance={100} decay={1.5} />
          <pointLight position={[0, -5, 10]} intensity={1.5} color="#9FE2BF" distance={100} decay={1.5} />

          <CelebrationScene phase={animationPhase} />
          <Stars radius={200} depth={100} count={3000} factor={4} saturation={0.5} color="#FC89AC" opacity={0.3} />
        </Canvas>
      </div>

      {/* 2D UI Overlay */}
      <CelebrationUI
        invitation={invitation}
        responses={responses}
        showDetails={showDetails}
        notificationSent={notificationSent}
        formatDate={formatDate}
        formatTime={formatTime}
        onRestart={() => {
          setCurrentStep(1);
          setShowDetails(false);
          setAnimationPhase('intro');
        }}
      />

      {/* Confetti bursts */}
      <ConfettiBurst trigger={animationPhase === 'finale'} count={150} />
    </div>
  );
}