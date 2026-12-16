import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors, Spacing, Typography, Shadows, BorderRadius } from '../constants/theme';

interface Props {
  onPress: () => void;
  style?: any;
}

export default function CreateInvitationButton({ onPress, style }: Props) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const pulseAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const pulseStyle = {
    transform: [{
      scale: pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.02],
      }),
    }],
  };

  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.96,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      damping: 15,
      stiffness: 150,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[styles.container, pulseStyle, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={styles.touchable}
      >
        <LinearGradient
          colors={[Colors.pink, Colors.pinkDark]}
          style={styles.gradient}
        >
          <View style={styles.content}>
            <Animated.View
              style={[
                styles.iconContainer,
                {
                  transform: [{
                    rotate: pulseAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '10deg'],
                    }),
                  }],
                },
              ]}
            >
              <Text style={styles.icon}>💌</Text>
            </Animated.View>
            <View style={styles.textContainer}>
              <Text style={styles.title}>Создать приглашение</Text>
              <Text style={styles.subtitle}>Волшебство начинается здесь ✨</Text>
            </View>
            <Animated.View
              style={[
                styles.arrow,
                {
                  transform: [{
                    translateX: pulseAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 8],
                    }),
                  }],
                },
              ]}
            >
              <Text style={styles.arrowText}>→</Text>
            </Animated.View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.glow,
  },
  touchable: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  gradient: {
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 28,
  },
  textContainer: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamilyDisplay,
  },
  subtitle: {
    fontSize: Typography.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: Typography.fontFamily,
    marginTop: 2,
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textInverse,
  },
});