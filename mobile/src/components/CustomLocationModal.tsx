import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Modal, Animated, Easing, KeyboardAvoidingView, Platform, ScrollView, Keyboard } from 'react-native';
import LinearGradient from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (address: string) => void;
  initialValue?: string;
}

const SUGGESTIONS = [
  { name: 'Парк Горького', address: 'Крымский вал, 9, Москва', icon: '🌳' },
  { name: 'Зарядье', address: 'Варварка, 6/1, Москва', icon: '🏞️' },
  { name: 'Ресторан "Вуаль"', address: 'Большая Никитская, 19, Москва', icon: '🍽️' },
  { name: 'Крыша O2 Lounge', address: 'Тверская, 18, Москва', icon: '🌆' },
  { name: 'Набережная реки Москвы', address: 'Берег реки Москвы', icon: '🌊' },
  { name: 'Парк "Сокольники"', address: 'Сокольнический вал, 1/1, Москва', icon: '🌲' },
  { name: 'Кафе "Пушкин"', address: 'Тверской бульвар, 26А, Москва', icon: '☕' },
  { name: 'Музей современного искусства "Гараж"', address: 'Крымский вал, 9, Москва', icon: '🎨' },
];

export default function CustomLocationModal({ isOpen, onClose, onSubmit, initialValue = '' }: Props) {
  const [text, setText] = useState(initialValue);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [filteredSuggestions, setFilteredSuggestions] = useState(SUGGESTIONS);
  const inputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    if (isOpen) {
      setText(initialValue);
      setShowSuggestions(true);
      setFilteredSuggestions(SUGGESTIONS);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start();
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 50, duration: 300, useNativeDriver: true }),
      ]).start();
      setShowSuggestions(false);
      Keyboard.dismiss();
    }
  }, [isOpen, initialValue]);

  useEffect(() => {
    if (text.length > 0) {
      const filtered = SUGGESTIONS.filter(s =>
        s.name.toLowerCase().includes(text.toLowerCase()) ||
        s.address.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredSuggestions(filtered);
    } else {
      setFilteredSuggestions(SUGGESTIONS);
    }
  }, [text]);

  const handleSubmit = () => {
    if (text.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSubmit(text.trim());
    }
  };

  const handleSuggestionPress = (suggestion: typeof SUGGESTIONS[0]) => {
    setText(`${suggestion.name}, ${suggestion.address}`);
    inputRef.current?.focus();
  };

  if (!isOpen && fadeAnim._value === 0) return null;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View
        style={[
          styles.overlay,
          { opacity: fadeAnim },
        ]}
        onTouchStart={onClose}
      >
        <Animated.View
          style={[
            styles.modalContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
          onTouchStart={(e) => e.stopPropagation()}
        >
          <View style={styles.modalHeader}>
            <LinearGradient colors={[Colors.pink, Colors.pinkDark]} style={styles.headerGradient}>
              <View style={styles.headerContent}>
                <Text style={styles.headerTitle}>📍 Своё место</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton} activeOpacity={0.7}>
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.inputSection}>
              <Text style={styles.sectionLabel}>Адрес или название места</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  ref={inputRef}
                  style={styles.input}
                  value={text}
                  onChangeText={setText}
                  placeholder="Например: Ресторан на крыше О2, Тверская 18"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="words"
                  autoCompleteType="address"
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  maxLength={200}
                />
                <Text style={styles.charCount}>{text.length}/200</Text>
              </View>
            </View>

            {showSuggestions && filteredSuggestions.length > 0 && (
              <View style={styles.suggestionsSection}>
                <Text style={styles.sectionLabel}>Популярные места</Text>
                <View style={styles.suggestionsList}>
                  {filteredSuggestions.map((suggestion, i) => (
                    <TouchableOpacity
                      key={suggestion.name}
                      onPress={() => handleSuggestionPress(suggestion)}
                      style={styles.suggestionCard}
                      activeOpacity={0.8}
                    >
                      <View style={styles.suggestionIcon}>
                        <Text style={styles.suggestionIconText}>{suggestion.icon}</Text>
                      </View>
                      <View style={styles.suggestionInfo}>
                        <Text style={styles.suggestionName}>{suggestion.name}</Text>
                        <Text style={styles.suggestionAddress}>📍 {suggestion.address}</Text>
                      </View>
                      <Text style={styles.suggestionArrow}>→</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.hintCard}>
              <LinearGradient colors={[Colors.cream, Colors.mint + '30']} style={styles.hintGradient}>
                <Text style={styles.hintText}>
                  Можно написать любое место — кафе, парк, кинотеатр или даже "у нас дома" 🏠
                </Text>
              </LinearGradient>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              onPress={onClose}
              style={styles.cancelButton}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelButtonText}>Отмена</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={!text.trim()}
              style={[
                styles.submitButton,
                !text.trim() && styles.submitButtonDisabled,
              ]}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={text.trim() ? [Colors.pink, Colors.pinkDark] : [Colors.textMuted, Colors.textLight]}
                style={styles.submitButtonGradient}
              >
                <Text style={styles.submitButtonText}>Выбрать это место →</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    backgroundColor: Colors.surface,
    maxHeight: '85%',
    overflow: 'hidden',
    ...Shadows.lg,
  },
  modalHeader: {
    position: 'relative',
  },
  headerGradient: {
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamilyDisplay,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: Typography.lg,
    fontWeight: '600',
    color: Colors.textInverse,
  },
  modalBody: {
    padding: Spacing.md,
    gap: Spacing.lg,
  },
  inputSection: {
    gap: Spacing.sm,
  },
  sectionLabel: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamily,
  },
  inputWrapper: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    paddingRight: 60,
    fontSize: Typography.md,
    color: Colors.text,
    fontFamily: Typography.fontFamily,
    minHeight: 50,
  },
  charCount: {
    position: 'absolute',
    right: Spacing.md,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    fontFamily: Typography.fontFamily,
  },
  suggestionsSection: {
    gap: Spacing.sm,
  },
  suggestionsList: {
    gap: Spacing.sm,
    maxHeight: 300,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  suggestionIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestionIconText: {
    fontSize: 20,
  },
  suggestionInfo: {
    flex: 1,
    minWidth: 0,
  },
  suggestionName: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
  },
  suggestionAddress: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    marginTop: 2,
  },
  suggestionArrow: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.pink,
  },
  hintCard: {
    marginTop: Spacing.sm,
  },
  hintGradient: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  hintText: {
    fontSize: Typography.sm,
    color: Colors.text,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    lineHeight: Typography.lineHeightNormal * Typography.sm,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.md,
    paddingBottom: Platform.OS === 'ios' ? 30 : Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    ...Shadows.sm,
  },
  cancelButtonText: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamily,
  },
  submitButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonGradient: {
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily,
  },
});