import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { ChecklistItem as ChecklistItemType } from '../store/invitationStore';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';

interface Props {
  item: ChecklistItemType;
  checked: boolean;
  onToggle: () => void;
  index: number;
}

export default function ChecklistItem({ item, checked, onToggle, index }: Props) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const checkAnim = React.useRef(new Animated.Value(checked ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.timing(checkAnim, {
      toValue: checked ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.back(1.5)),
      useNativeDriver: true,
    }).start();
  }, [checked]);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      damping: 15,
      stiffness: 150,
      useNativeDriver: true,
    }).start(() => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        damping: 15,
        stiffness: 150,
        useNativeDriver: true,
      }).start();
    });
    onToggle();
  };

  const isRequired = item.required;

  return (
    <Animated.View
      style={[styles.container, { transform: [{ scale: scaleAnim }] }]}
    >
      <TouchableOpacity onPress={handlePress} activeOpacity={1} style={styles.touchable}>
        <View style={styles.content}>
          {/* Checkbox */}
          <Animated.View style={styles.checkboxContainer}>
            <Animated.View
              style={[
                styles.checkbox,
                checked && styles.checkboxChecked,
                { backgroundColor: checked ? Colors.pink : 'transparent' },
                { borderColor: checked ? Colors.pink : Colors.border },
              ]}
            >
              <Animated.View
                style={[
                  styles.checkmark,
                  {
                    opacity: checkAnim,
                    transform: [
                      { scale: checkAnim },
                      { rotate: checkAnim.interpolate({ inputRange: [0, 1], outputRange: ['-45deg', '0deg'] }) },
                    ],
                  },
                ]}
              />
            </Animated.View>

            {isRequired && !checked && (
              <Animated.Text style={styles.requiredMark}>*</Animated.Text>
            )}
          </Animated.View>

          {/* Icon */}
          <View style={styles.iconContainer}>
            <Text style={styles.iconText}>{getItemEmoji(item.id)}</Text>
          </View>

          {/* Text */}
          <View style={styles.textContainer}>
            <Animated.Text
              style={[
                styles.itemText,
                checked && styles.itemTextChecked,
                { color: checked ? Colors.textLight : Colors.text },
              ]}
            >
              {item.text}
            </Animated.Text>
            {isRequired && (
              <View style={styles.requiredBadge}>
                <Text style={styles.requiredBadgeText}>Обязательно</Text>
              </View>
            )}
          </View>
        </View>

        {/* Checked indicator */}
        <Animated.View
          style={[
            styles.checkedIndicator,
            { opacity: checkAnim },
            { transform: [{ translateX: checkAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] },
          ]}
        >
          <Text style={styles.checkedText}>✓</Text>
        </Animated.View>
      </TouchableOpacity>

      {/* Ripple effect */}
      <Animated.View
        style={[
          styles.ripple,
          { opacity: checkAnim },
          { transform: [{ scale: checkAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 2] }) }] },
        ]}
      />
    </Animated.View>
  );
}

function getItemEmoji(id: string): string {
  const emojis: Record<string, string> = {
    '1': '💖',
    '2': '🧠',
    '3': '✨',
    '4': '😊',
    '5': '☀️',
    '6': '🌈',
    '7': '🎢',
    '8': '🌅',
  };
  return emojis[id] || '✨';
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  touchable: {
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  checkboxContainer: {
    position: 'relative',
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.pink,
    borderColor: Colors.pink,
  },
  checkmark: {
    width: 16,
    height: 9,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: Colors.textInverse,
    transform: [{ rotate: '-45deg' }],
  },
  requiredMark: {
    position: 'absolute',
    top: -4,
    right: -4,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.pink,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  textContainer: {
    flex: 1,
    gap: Spacing.xs,
  },
  itemText: {
    fontSize: Typography.md,
    fontFamily: Typography.fontFamily,
    lineHeight: Typography.lineHeightNormal * Typography.md,
  },
  itemTextChecked: {
    textDecorationLine: 'line-through',
  },
  requiredBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.pink + '20',
    alignSelf: 'flex-start',
  },
  requiredBadgeText: {
    fontSize: Typography.xs,
    fontWeight: '600',
    color: Colors.pink,
    fontFamily: Typography.fontFamily,
  },
  checkedIndicator: {
    position: 'absolute',
    right: Spacing.md,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.mint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkedText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  ripple: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.pink + '30',
    borderRadius: BorderRadius.lg,
  },
});