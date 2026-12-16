import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing, Dimensions, ScrollView, Image } from 'react-native';
import LinearGradient from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import LottieView from 'lottie-react-native';
import * as Haptics from 'expo-haptics';

import { Invitation } from '../store/invitationStore';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';
import FloatingHearts from './FloatingHearts';

interface Props {
  invitation: Invitation | null;
  responses: any;
  onRestart: () => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function CelebrationView({ invitation, responses, onRestart }: Props) {
  const [showDetails, setShowDetails] = useState(false);
  const [notificationSent, setNotificationSent] = useState(false);

  // Animations
  const heartScale = useRef(new Animated.Value(0)).current;
  const heartRotate = useRef(new Animated.Value(0)).current;
  const particlesOpacity = useRef(new Animated.Value(0)).current;
  const detailsFade = useRef(new Animated.Value(0)).current;
  const detailsSlide = useRef(new Animated.Value(50)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Heart animation
    Animated.parallel([
      Animated.timing(heartScale, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(heartRotate, {
          toValue: 1,
          duration: 20000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ),
    ]).start();

    // Particles
    Animated.timing(particlesOpacity, {
      toValue: 1,
      duration: 1000,
      delay: 500,
      useNativeDriver: true,
    }).start();

    // Confetti bursts
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        Animated.timing(confettiAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start(() => {
          confettiAnim.setValue(0);
        });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }, i * 800);
    }

    // Show details after animation
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(detailsFade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(detailsSlide, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start();
      setShowDetails(true);
    }, 2000);

    // Send notification
    sendNotification();
  }, []);

  const sendNotification = async () => {
    // In real app, this would trigger the backend notification
    setNotificationSent(true);
  };

  const formatDate = (dateTime: string) => {
    if (!dateTime) return '';
    return new Date(dateTime).toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  };

  const formatTime = (dateTime: string) => {
    if (!dateTime) return '';
    return new Date(dateTime).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const recipientName = invitation?.recipientName || 'Она';
  const senderName = invitation?.senderName || 'Кто-то особенный';
  const locationName = responses.location?.name || 'Секретное место';
  const locationAddress = responses.location?.address || '';

  return (
    <View style={styles.container}>
      <FloatingHearts count={12} />

      {/* Animated background particles */}
      <Animated.View
        style={[
          styles.particlesContainer,
          { opacity: particlesOpacity },
        ]}
      >
        {Array.from({ length: 20 }, (_, i) => (
          <Particle key={i} index={i} />
        ))}
      </Animated.View>

      {/* Central heart animation */}
      <View style={styles.centerContainer}>
        <Animated.View
          style={[
            styles.heartContainer,
            {
              transform: [
                { scale: heartScale },
                { rotate: heartRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
              ],
            },
          ]}
        >
          <View style={styles.heartInner}>
            <Text style={styles.bigHeart}>💕</Text>
          </View>

          {/* Pulsing rings */}
          <Animated.View
            style={[
              styles.pulseRing,
              {
                opacity: heartScale.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
                transform: [{ scale: heartScale.interpolate({ inputRange: [0, 1], outputRange: [0.5, 2] }) }],
              ],
            ]}
          />
          <Animated.View
            style={[
              styles.pulseRing,
              {
                opacity: heartScale.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0] }),
                transform: [{ scale: heartScale.interpolate({ inputRange: [0, 1], outputRange: [0.3, 2.5] }) }],
              ],
            ]}
          />
        </Animated.View>

        {/* Success text */}
        <Animated.View
          style={[
            styles.successTextContainer,
            { opacity: heartScale, transform: [{ translateY: heartScale.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] },
          ]}
        >
          <Text style={styles.successTitle}>Она сказала ДА! ✨</Text>
          <Text style={styles.successSubtitle}>
            {senderName} в небе от счастья 💖
          </Text>
        </Animated.View>
      </View>

      {/* Confetti */}
      <ConfettiBurst anim={confettiAnim} />

      {/* Details panel */}
      <Animated.View
        style={[
          styles.detailsPanel,
          { opacity: detailsFade, transform: [{ translateY: detailsSlide }] },
        ]}
      >
        <BlurView intensity={80} style={styles.detailsBlur}>
          <LinearGradient colors={['transparent', 'rgba(252, 137, 172, 0.05)']} style={styles.detailsGradient}>
            <View style={styles.detailsContent}>
              {/* Header */}
              <View style={styles.detailsHeader}>
                <View style={styles.successBadge}>
                  <Text style={styles.successBadgeText}>✓</Text>
                </View>
                <Text style={styles.detailsTitle}>Свидание запланировано!</Text>
                <Text style={styles.detailsSubtitle}>
                  {recipientName} согласилась! Подробности ниже 💕
                </Text>
              </View>

              {/* Details grid */}
              <View style={styles.detailsGrid}>
                <DetailCard
                  icon="📅"
                  label="Дата"
                  value={formatDate(responses.dateTime)}
                  color={Colors.pink}
                />
                <DetailCard
                  icon="🕐"
                  label="Время"
                  value={formatTime(responses.dateTime)}
                  color={Colors.cream}
                />
                <DetailCard
                  icon="📍"
                  label="Место"
                  value={locationName}
                  subtitle={locationAddress}
                  color={Colors.mint}
                />
              </View>

              {/* Notification status */}
              <View style={[
                styles.notificationCard,
                notificationSent ? styles.notificationSent : styles.notificationPending,
              ]}>
                <View style={[
                  styles.notificationIcon,
                  notificationSent ? styles.notificationIconSent : styles.notificationIconPending,
                ]}>
                  <Text style={styles.notificationIconText}>
                    {notificationSent ? '✓' : '📱'}
                  </Text>
                </View>
                <View>
                  <Text style={[
                    styles.notificationTitle,
                    notificationSent ? styles.notificationTitleSent : styles.notificationTitlePending,
                  ]}>
                    {notificationSent ? 'Уведомление отправлено!' : 'Отправка уведомления...'}
                  </Text>
                  <Text style={styles.notificationSubtitle}>
                    {senderName} получит пуш-уведомление на телефон
                  </Text>
                </View>
              </View>

              {/* Action buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  onPress={onRestart}
                  style={styles.restartButton}
                  activeOpacity={0.9}
                >
                  <LinearGradient colors={[Colors.pink, Colors.pinkDark]} style={styles.restartButtonGradient}>
                    <View style={styles.restartButtonContent}>
                      <Text style={styles.restartButtonIcon}>🔄</Text>
                      <Text style={styles.restartButtonText}>Создать новое</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={styles.shareButton}
                  activeOpacity={0.9}
                >
                  <LinearGradient colors={[Colors.mint, Colors.mintDark]} style={styles.shareButtonGradient}>
                    <View style={styles.shareButtonContent}>
                      <Text style={styles.shareButtonIcon}>📤</Text>
                      <Text style={styles.shareButtonText}>Поделиться</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Romantic quote */}
              <View style={styles.quoteCard}>
                <Text style={styles.quoteText}>
                  «Любовь — это не смотреть друг на друга, а смотреть в одном направлении.»
                </Text>
                <Text style={styles.quoteAuthor}>
                  — Антуан де Сент-Экзюпери
                </Text>
              </View>
            </View>
          </LinearGradient>
        </BlurView>
      </Animated.View>
    </View>
  );
}

// Particle component
function Particle({ index }: { index: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const duration = 4000 + Math.random() * 3000;
    const delay = Math.random() * 2000;

    const start = () => {
      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(() => setTimeout(start, delay));
    };

    setTimeout(start, delay);
  }, []);

  const size = 10 + Math.random() * 20;
  const startX = Math.random() * SCREEN_WIDTH;
  const emojis = ['✨', '💖', '💕', '💗', '💓', '💞', '💘', '❤️', '🌸', '🦋'];
  const emoji = emojis[Math.floor(Math.random() * emojis.length)];

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_HEIGHT + 100, -100],
  });

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [startX, startX + (Math.random() - 0.5) * 200],
  });

  const opacity = anim.interpolate({
    inputRange: [0, 0.1, 0.9, 1],
    outputRange: [0, 0.7, 0.7, 0],
  });

  const scale = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.5, 1.2, 0.8],
  });

  const rotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          transform: [
            { translateX },
            { translateY },
            { scale },
            { rotate },
          ],
          opacity,
        },
      ]}
    >
      <Text style={[styles.particleText, { fontSize: size }]}>{emoji}</Text>
    </Animated.View>
  );
}

// Confetti burst
function ConfettiBurst({ anim }: { anim: Animated.Value }) {
  return (
    <Animated.View
      style={[
        styles.confettiContainer,
        { opacity: anim },
      ]}
    >
      {Array.from({ length: 50 }, (_, i) => (
        <ConfettiPiece key={i} index={i} anim={anim} />
      ))}
    </Animated.View>
  );
}

function ConfettiPiece({ index, anim }: { index: number; anim: Animated.Value }) {
  const colors = [Colors.pink, Colors.cream, Colors.mint, Colors.pinkDark, Colors.mintDark];
  const color = colors[index % colors.length];
  const size = 8 + Math.random() * 8;
  const startX = SCREEN_WIDTH / 2 + (Math.random() - 0.5) * 100;
  const startY = SCREEN_HEIGHT * 0.3;

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [startX, startX + (Math.random() - 0.5) * 300],
  });

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [startY, startY + 400],
  });

  const rotation = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '720deg'],
  });

  const opacity = anim.interpolate({
    inputRange: [0, 0.8, 1],
    outputRange: [0, 1, 0],
  });

  const scale = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  return (
    <Animated.View
      style={[
        styles.confettiPiece,
        {
          backgroundColor: color,
          width: size,
          height: size,
          transform: [
            { translateX },
            { translateY },
            { rotate: rotation },
            { scale },
          ],
          opacity,
        },
      ]}
    />
  );
}

function DetailCard({ icon, label, value, subtitle, color }: any) {
  return (
    <TouchableOpacity style={styles.detailCard} activeOpacity={0.8}>
      <View style={[
        styles.detailIcon,
        { backgroundColor: color + '20' },
      ]}>
        <Text style={[styles.detailIconText, { color }]}>{icon}</Text>
      </View>
      <View style={styles.detailInfo}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
        {subtitle && <Text style={styles.detailSubtitle}>{subtitle}</Text>}
      </View>
    </TouchableOpacity>
  );
}

import { useState, useRef } from 'react';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  particlesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  particle: {
    position: 'absolute',
  },
  particleText: {
    textAlign: 'center',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  heartContainer: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(252, 137, 172, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  heartInner: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.glow,
  },
  bigHeart: {
    fontSize: 70,
  },
  pulseRing: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    borderColor: Colors.pink,
  },
  successTextContainer: {
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  successTitle: {
    fontSize: Typography.xxxl,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  successSubtitle: {
    fontSize: Typography.md,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
  },

  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  confettiPiece: {
    position: 'absolute',
    borderRadius: 2,
  },

  detailsPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '70%',
  },
  detailsBlur: {
    flex: 1,
  },
  detailsGradient: {
    flex: 1,
    paddingTop: Spacing.lg,
  },
  detailsContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  detailsHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  successBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.mint,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadows.glowMint,
  },
  successBadgeText: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  detailsTitle: {
    fontSize: Typography.xxxl,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  detailsSubtitle: {
    fontSize: Typography.md,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
  },

  detailsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  detailCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    ...Shadows.sm,
  },
  detailIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  detailIconText: {
    fontSize: 20,
  },
  detailInfo: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: Typography.xs,
    fontWeight: '600',
    color: Colors.pink,
    fontFamily: Typography.fontFamily,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
    textAlign: 'center',
  },
  detailSubtitle: {
    fontSize: Typography.xs,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    marginTop: 2,
  },

  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  notificationSent: {
    backgroundColor: Colors.mint + '15',
    borderWidth: 1,
    borderColor: Colors.mint + '50',
  },
  notificationPending: {
    backgroundColor: Colors.cream + '15',
    borderWidth: 1,
    borderColor: Colors.cream + '50',
  },
  notificationIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationIconSent: {
    backgroundColor: Colors.mint,
  },
  notificationIconPending: {
    backgroundColor: Colors.cream,
  },
  notificationIconText: {
    fontSize: 20,
  },
  notificationTitle: {
    fontSize: Typography.md,
    fontWeight: '600',
    fontFamily: Typography.fontFamilyDisplay,
  },
  notificationTitleSent: {
    color: Colors.mintDark,
  },
  notificationTitlePending: {
    color: Colors.pink,
  },
  notificationSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    marginTop: 2,
  },

  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  restartButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  restartButtonGradient: {
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  restartButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  restartButtonIcon: {
    fontSize: Typography.md,
  },
  restartButtonText: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily,
  },
  shareButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.glowMint,
  },
  shareButtonGradient: {
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  shareButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  shareButtonIcon: {
    fontSize: Typography.md,
  },
  shareButtonText: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily,
  },

  quoteCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.pink + '05',
    borderWidth: 1,
    borderColor: Colors.pink + '20',
  },
  quoteText: {
    fontSize: Typography.md,
    color: Colors.text,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    lineHeight: Typography.lineHeightNormal * Typography.md,
    fontStyle: 'italic',
    marginBottom: Spacing.sm,
  },
  quoteAuthor: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});