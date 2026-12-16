import React from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  currentStep: number;
  totalSteps?: number;
}

const STEP_LABELS = {
  1: 'Приглашение',
  2: 'Чек-лист',
  3: 'Дата и место',
  4: 'Волшебство',
};

export default function StepIndicator({ currentStep, totalSteps = 4 }: Props) {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);
  const dotSize = 12;
  const lineWidth = (SCREEN_WIDTH - 64 - dotSize * totalSteps) / (totalSteps - 1);

  const renderStep = (step: number, index: number) => {
    const isActive = step === currentStep;
    const isCompleted = step < currentStep;

    return (
      <View key={step} style={styles.stepContainer}>
        <Animated.View
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              backgroundColor: isCompleted ? Colors.mint : isActive ? Colors.pink : Colors.border,
              transform: [{ scale: isActive ? 1.3 : 1 }],
            },
          ]}
        >
          {isCompleted && (
            <View style={styles.checkmark}>
              <Text style={styles.checkmarkText}>✓</Text>
            </View>
          )}
        </Animated.View>

        {index < steps.length - 1 && (
          <Animated.View
            style={[
              styles.line,
              {
                width: lineWidth,
                backgroundColor: step < currentStep
                  ? 'transparent'
                  : Colors.border,
              },
            ]}
          >
            {step < currentStep && (
              <LinearGradient
                colors={[Colors.pink, Colors.mint]}
                style={styles.lineGradient}
              />
            )}
          </Animated.View>
        )}

        <View style={styles.labelContainer}>
          <Text
            style={[
              styles.label,
              {
                color: step <= currentStep ? Colors.text : Colors.textLight,
                fontWeight: isActive ? '600' : '400',
              },
            ]}
          >
            {STEP_LABELS[step as keyof typeof STEP_LABELS]}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.stepsRow}>
        {steps.map(renderStep)}
      </View>
    </View>
  );
}

import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  stepContainer: {
    alignItems: 'center',
    flex: 1,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  checkmark: {
    position: 'absolute',
  },
  checkmarkText: {
    color: Colors.textInverse,
    fontSize: 8,
    fontWeight: '700',
  },
  line: {
    position: 'absolute',
    top: 5,
    height: 2,
    borderRadius: 1,
    overflow: 'hidden',
    left: 12,
  },
  lineGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  labelContainer: {
    marginTop: Spacing.sm,
    width: 70,
    alignItems: 'center',
  },
  label: {
    fontSize: 10,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
  },
});