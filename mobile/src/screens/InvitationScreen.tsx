import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, SafeAreaView, TouchableOpacity, Animated, Easing, Dimensions, KeyboardAvoidingView, Platform, TextInput, Modal, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

import { useInvitationStore } from '../store/invitationStore';
import { RootStackParamList } from '../navigation/types';
import { Colors, Spacing, Typography, Shadows, BorderRadius, Animation } from '../constants/theme';
import FloatingHearts from '../components/FloatingHearts';
import StepIndicator from '../components/StepIndicator';
import RunawayButton from '../components/RunawayButton';
import ChecklistItem from '../components/ChecklistItem';
import DateTimePicker from '../components/DateTimePicker';
import LocationSelector from '../components/LocationSelector';
import CustomLocationModal from '../components/CustomLocationModal';
import CelebrationView from '../components/CelebrationView';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function InvitationScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'Invitation'>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Invitation'>>();
  const {
    invitation,
    currentStep,
    responses,
    checklistItems,
    locations,
    setInvitation,
    rememberCreatedInvitation,
    pushToken,
    registerPushToken,
    setCurrentStep,
    updateResponse,
    toggleChecklistItem,
    setDateTime,
    setLocation,
    setCustomLocation,
    fetchInvitation,
    updateInvitationStep,
    isChecklistComplete,
    canProceedFromStep3,
    connectSocket,
    disconnectSocket,
    reset,
  } = useInvitationStore();

  const { mode, invitationId } = route.params || {};
  const [showCustomLocationModal, setShowCustomLocationModal] = useState(false);
  const [customLocationText, setCustomLocationText] = useState('');
  const [formData, setFormData] = useState({
    senderName: '',
    recipientName: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isCreating, setIsCreating] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (mode === 'view' && invitationId) {
      fetchInvitation(invitationId).then((inv) => {
        connectSocket(inv.id);
      });
    }
    return () => disconnectSocket();
  }, [invitationId, mode]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.senderName.trim()) newErrors.senderName = 'Введите ваше имя';
    if (!formData.recipientName.trim()) newErrors.recipientName = 'Введите имя получателя';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleCreateInvitation = async () => {
    if (!validateForm()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch(`${__DEV__ ? 'http://10.0.2.2:3000' : 'https://your-domain.com'}/api/invitations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to create');

      const data = await response.json();
      setInvitation(data.invitation);
      let ownerCredentialSaved = false;
      try {
        await rememberCreatedInvitation(data.invitation, data.ownerCredential);
        ownerCredentialSaved = true;
      } catch (storageError) {
        console.error('Unable to save invitation to this device:', storageError);
        Alert.alert(
          'Приглашение создано',
          'Не удалось сохранить приглашение и ключ владельца на этом устройстве. Push-уведомления для него не будут работать.'
        );
      }
      if (ownerCredentialSaved && pushToken) {
        try {
          await registerPushToken(pushToken);
        } catch (pushError) {
          console.error('Unable to bind owner push token:', pushError);
          Alert.alert('Приглашение создано', 'Не удалось подключить push-уведомления на этом устройстве.');
        }
      }
      connectSocket(data.invitation.id);
      navigation.navigate('Invitation', { mode: 'view', invitationId: data.invitation.id });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Ошибка', 'Не удалось создать приглашение');
    } finally {
      setIsCreating(false);
    }
  };

  const handleAccept = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentStep(2);
  };

  const handleDecline = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    // Runaway button handles this visually
  };

  const handleContinue = async () => {
    if (currentStep === 1) {
      handleAccept();
    } else if (currentStep === 2) {
      if (!isChecklistComplete()) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        return;
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentStep(3);
    } else if (currentStep === 3) {
      if (!canProceedFromStep3()) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        return;
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setCurrentStep(4);
      if (invitation) {
        await updateInvitationStep(invitation.id, 4, responses);
      }
    }
  };

  const handleLocationSelect = (location: any) => {
    if (location.id === 'custom') {
      setShowCustomLocationModal(true);
    } else {
      setLocation(location);
      setCustomLocationText('');
    }
  };

  const handleCustomLocationSubmit = (address: string) => {
    const customLocation = {
      id: 'custom',
      name: 'Собственное место',
      type: 'custom',
      icon: '✨',
      romantic: true,
      address,
      custom: true,
    };
    setLocation(customLocation);
    setCustomLocation(address);
    setShowCustomLocationModal(false);
  };

  // Render different steps
  const renderStep1 = () => {
    if (mode === 'create' || !invitation) {
      return (
        <CreateInvitationForm
          formData={formData}
          setFormData={setFormData}
          errors={errors}
          isCreating={isCreating}
          onSubmit={handleCreateInvitation}
        />
      );
    }

    return (
      <View style={styles.stepContainer}>
        <Animated.View
          style={[styles.invitationCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
        >
          <View style={styles.invitationIcon}>
            <Text style={styles.bigEmoji}>💕</Text>
          </View>
          <Text style={styles.invitationTitle}>Приглашение для</Text>
          <Text style={styles.recipientName}>{invitation.recipientName}</Text>
          <Text style={styles.invitationMessage}>"{invitation.message}"</Text>
          <Text style={styles.fromText}>От {invitation.senderName} с любовью 💕</Text>

          <View style={styles.buttonRow}>
            <RunawayButton
              text="Отклонить"
              onPress={handleDecline}
              style={styles.declineButton}
              color={Colors.error}
            />
            <TouchableOpacity
              onPress={handleAccept}
              style={styles.acceptButton}
              activeOpacity={0.9}
            >
              <LinearGradient colors={[Colors.pink, Colors.pinkDark]} style={styles.acceptButtonGradient}>
                <View style={styles.acceptButtonContent}>
                  <Text style={styles.acceptButtonText}>Принять</Text>
                  <Text style={styles.arrow}>→</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    );
  };

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <View style={styles.checklistHeader}>
        <Text style={styles.checklistTitle}>Чек-лист для идеального свидания</Text>
        <Text style={styles.checklistSubtitle}>Отметь все обязательные пункты ✨</Text>
      </View>

      <ScrollView style={styles.checklistScroll} showsVerticalScrollIndicator={false}>
        {checklistItems.map((item, index) => (
          <ChecklistItem
            key={item.id}
            item={item}
            checked={responses.checklist?.[item.id] || false}
            onToggle={() => toggleChecklistItem(item.id)}
            index={index}
          />
        ))}
      </ScrollView>

      <TouchableOpacity
        onPress={handleContinue}
        disabled={!isChecklistComplete()}
        style={[
          styles.continueButton,
          !isChecklistComplete() && styles.continueButtonDisabled,
        ]}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={isChecklistComplete() ? [Colors.pink, Colors.pinkDark] : [Colors.textMuted, Colors.textLight]}
          style={styles.continueButtonGradient}
        >
          <Text style={styles.continueButtonText}>
            {isChecklistComplete() ? 'Продолжить →' : `Отметь обязательные пункты`}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <DateTimePicker
        selectedDateTime={responses.dateTime ?? null}
        onChange={setDateTime}
        minDate={new Date()}
        maxDate={new Date(new Date().getFullYear() + 1, 11, 31)}
      />

      <View style={styles.sectionDivider} />

      <LocationSelector
        locations={locations}
        selectedLocation={responses.location ?? null}
        onSelect={handleLocationSelect}
      />
    </View>
  );

  const renderStep4 = () => (
    <CelebrationView
      invitation={invitation}
      responses={responses}
      onRestart={() => {
        reset();
        navigation.goBack();
      }}
    />
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      default: return renderStep1();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.background}>
        <FloatingHearts count={6} />
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <StepIndicator currentStep={currentStep} totalSteps={4} />
          {renderCurrentStep()}
          <View style={{ height: 100 }} />
        </ScrollView>
      </View>

      <CustomLocationModal
        isOpen={showCustomLocationModal}
        onClose={() => setShowCustomLocationModal(false)}
        onSubmit={handleCustomLocationSubmit}
        initialValue={customLocationText}
      />
    </SafeAreaView>
  );
}

// Sub-components
function CreateInvitationForm({ formData, setFormData, errors, isCreating, onSubmit }: any) {
  return (
    <View style={styles.stepContainer}>
      <Animated.View
        style={[styles.formCard, { opacity: fadeAnim.current, transform: [{ translateY: slideAnim.current }] }]}
      >
        <View style={styles.formIcon}>
          <Text style={styles.formEmoji}>💌</Text>
        </View>
        <Text style={styles.formTitle}>Создать приглашение</Text>
        <Text style={styles.formSubtitle}>Напиши волшебное приглашение для особого человека</Text>

        <View style={styles.formFields}>
          <FormField
            label="Твое имя *"
            value={formData.senderName}
            onChangeText={(text: string) => setFormData({ ...formData, senderName: text })}
            error={errors.senderName}
            placeholder="Например: Алексей"
            autoCapitalize="words"
          />
          <FormField
            label="Имя получателя *"
            value={formData.recipientName}
            onChangeText={(text: string) => setFormData({ ...formData, recipientName: text })}
            error={errors.recipientName}
            placeholder="Например: Мария"
            autoCapitalize="words"
          />
          <FormField
            label="Сообщение"
            value={formData.message}
            onChangeText={(text: string) => setFormData({ ...formData, message: text })}
            placeholder="Хочу пригласить тебя на свидание! ❤️"
            multiline
            numberOfLines={4}
          />
        </View>

        <TouchableOpacity
          onPress={onSubmit}
          disabled={isCreating}
          style={[styles.submitButton, isCreating && styles.submitButtonDisabled]}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={isCreating ? [Colors.textMuted, Colors.textLight] : [Colors.pink, Colors.pinkDark]}
            style={styles.submitButtonGradient}
          >
            <Text style={styles.submitButtonText}>
              {isCreating ? 'Создаем волшебство... ✨' : 'Создать приглашение →'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

function FormField({ label, value, onChangeText, error, placeholder, multiline, numberOfLines, autoCapitalize }: any) {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          error && styles.inputError,
          multiline && styles.inputMultiline,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        multiline={multiline}
        numberOfLines={numberOfLines}
        autoCapitalize={autoCapitalize}
        autoComplete="name"
      />
      {error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

const fadeAnim = { current: new Animated.Value(0) };
const slideAnim = { current: new Animated.Value(50) };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  background: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  stepContainer: {
    width: '100%',
  },
  invitationCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  invitationIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  bigEmoji: {
    fontSize: 40,
  },
  invitationTitle: {
    fontSize: Typography.lg,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.xs,
  },
  recipientName: {
    fontSize: Typography.xxxl,
    fontWeight: '700',
    color: Colors.pink,
    fontFamily: Typography.fontFamilyDisplay,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  invitationMessage: {
    fontSize: Typography.md,
    color: Colors.textSecondary,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    lineHeight: Typography.lineHeightNormal * Typography.md,
    marginBottom: Spacing.md,
    fontStyle: 'italic',
    paddingHorizontal: Spacing.md,
  },
  fromText: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    marginBottom: Spacing.xl,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
  },
  declineButton: {
    flex: 1,
  },
  acceptButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  acceptButtonGradient: {
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  acceptButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  acceptButtonText: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily,
  },
  arrow: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: Colors.textInverse,
  },

  // Checklist
  checklistHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  checklistTitle: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  checklistSubtitle: {
    fontSize: Typography.md,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
  },
  checklistScroll: {
    maxHeight: 400,
  },

  // Continue button
  continueButton: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginTop: Spacing.md,
    ...Shadows.md,
  },
  continueButtonDisabled: {
    opacity: 0.6,
  },
  continueButtonGradient: {
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  continueButtonText: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily,
  },

  // Form
  formCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    ...Shadows.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  formIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  formEmoji: {
    fontSize: 32,
  },
  formTitle: {
    fontSize: Typography.xxl,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  formSubtitle: {
    fontSize: Typography.md,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  formFields: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  fieldContainer: {
    gap: Spacing.xs,
  },
  fieldLabel: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamily,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: Typography.md,
    color: Colors.text,
    fontFamily: Typography.fontFamily,
  },
  inputError: {
    borderColor: Colors.error,
  },
  inputMultiline: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  fieldError: {
    fontSize: Typography.xs,
    color: Colors.error,
    fontFamily: Typography.fontFamily,
  },
  submitButton: {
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

  sectionDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.lg,
  },
});