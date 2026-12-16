import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing, Dimensions, PanResponder, LayoutChangeEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Props {
  text: string;
  onPress: () => void;
  style?: any;
  color?: string;
  maxOffset?: number;
}

const MESSAGES = [
  'Не нажимай! 😜',
  'Я убегу! 🏃‍♀️',
  'Попробуй ещё раз 😉',
  'Хорошо, нажми... 💕',
];

export default function RunawayButton({ text, onPress, style, color = '#EF4444', maxOffset = 80 }: Props) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [hoverCount, setHoverCount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const buttonRef = useRef<TouchableOpacity>(null);
  const containerRef = useRef<View>(null);
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (e, gestureState) => {
        // Track finger position for runaway calculation
      },
      onPanResponderRelease: () => {},
    })
  ).current;

  const generateNewPosition = () => {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * maxOffset * 0.8 + maxOffset * 0.2;
    return {
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
    };
  };

  const handleTouchStart = () => {
    if (hoverCount >= 3) return; // Allow click after 3 attempts

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newPos = generateNewPosition();
    setPosition(newPos);
    setHoverCount(c => c + 1);
    setIsAnimating(true);

    setTimeout(() => setIsAnimating(false), 300);
  };

  const handlePress = () => {
    if (hoverCount >= 3) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onPress();
    } else {
      handleTouchStart();
    }
  };

  const currentMessage = MESSAGES[Math.min(hoverCount, MESSAGES.length - 1)];

  return (
    <View ref={containerRef} style={[styles.container, style]} {...panResponder.panHandlers}>
      <Animated.View
        style={[
          styles.button,
          {
            transform: [
              { translateX: position.x },
              { translateY: position.y },
            ],
          },
        ]}
      >
        <TouchableOpacity
          ref={buttonRef}
          onPress={handlePress}
          onPressIn={handleTouchStart}
          activeOpacity={0.9}
          style={styles.touchable}
        >
          <LinearGradient
            colors={[color, `${color}DD`]}
            style={styles.gradient}
          >
            <View style={styles.content}>
              <Text style={styles.buttonText}>
                {hoverCount >= 3 ? currentMessage : text}
              </Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {isAnimating && (
          <Animated.View style={styles.particles}>
            {[1, 2, 3].map((i) => (
              <Animated.Text
                key={i}
                style={[
                  styles.particle,
                  {
                    transform: [
                      { translateX: (Math.random() - 0.5) * 60 },
                      { translateY: (Math.random() - 0.5) * 60 },
                      { rotate: `${(Math.random() - 0.5) * 180}deg` },
                    ],
                  },
                ]}
              >
                {['💨', '✨', '💖'][i - 1]}
              </Animated.Text>
            ))}
          </Animated.View>
        )}
      </Animated.View>

      {hoverCount > 0 && hoverCount < 3 && (
        <Animated.View style={styles.tooltip}>
          <Text style={styles.tooltipText}>
            {hoverCount === 1 ? 'Поймай меня! 😄' : 'Почти получилось... 🎯'}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';

const styles = StyleSheet.create({
  container: {
    minWidth: 160,
    alignItems: 'center',
  },
  button: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  touchable: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  gradient: {
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    minWidth: 160,
    alignItems: 'center',
    ...Shadows.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily,
  },
  particles: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  particle: {
    fontSize: 20,
    position: 'absolute',
  },
  tooltip: {
    position: 'absolute',
    bottom: -36,
    left: '50%',
    marginLeft: -80,
    width: 160,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.pink,
    alignItems: 'center',
  },
  tooltipText: {
    fontSize: Typography.xs,
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
  },
});