import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const HEARTS = ['💖', '💕', '💗', '💓', '💞', '💘', '❤️', '🧡', '💛', '💚', '💙', '💜'];

interface Props {
  count?: number;
}

export default function FloatingHearts({ count = 8 }: Props) {
  const heartsRef = useRef<Animated.Value[]>([]);

  useEffect(() => {
    heartsRef.current = Array.from({ length: count }, () => new Animated.Value(0));

    heartsRef.current.forEach((anim, i) => {
      const delay = Math.random() * 3000;
      const duration = 6000 + Math.random() * 4000;

      const startAnimation = () => {
        anim.setValue(0);
        Animated.timing(anim, {
          toValue: 1,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }).start(() => {
          setTimeout(startAnimation, delay);
        });
      };

      setTimeout(startAnimation, Math.random() * 2000);
    });
  }, [count]);

  const renderHeart = (index: number) => {
    const anim = heartsRef.current[index];
    if (!anim) return null;

    const startX = Math.random() * SCREEN_WIDTH;
    const endX = startX + (Math.random() - 0.5) * 100;
    const size = 20 + Math.random() * 20;
    const heart = HEARTS[Math.floor(Math.random() * HEARTS.length)];

    const translateY = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [SCREEN_HEIGHT + 100, -100],
    });

    const translateX = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [startX, endX],
    });

    const opacity = anim.interpolate({
      inputRange: [0, 0.1, 0.9, 1],
      outputRange: [0, 0.6, 0.6, 0],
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
        key={index}
        style={[
          styles.heart,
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
        <Text style={[styles.heartText, { fontSize: size }]}>{heart}</Text>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container} pointerEvents="none">
      {Array.from({ length: count }, (_, i) => renderHeart(i))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  heart: {
    position: 'absolute',
  },
  heartText: {
    textAlign: 'center',
  },
});