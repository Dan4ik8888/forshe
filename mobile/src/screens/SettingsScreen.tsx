import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, Switch, Alert, Platform, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

import { useInvitationStore } from '../store/invitationStore';
import { registerForPushNotifications } from '../utils/notifications';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';
import FloatingHearts from '../components/FloatingHearts';

export default function SettingsScreen() {
  const { registerPushToken, reset } = useInvitationStore();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'undetermined'>('undetermined');

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setPermissionStatus(status);
    setNotificationsEnabled(status === 'granted');
  };

  const toggleNotifications = async (enabled: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (enabled) {
      const { status } = await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowBadge: true, allowSound: true },
      });
      if (status === 'granted') {
        const token = await registerForPushNotifications();
        if (token) {
          try {
            await registerPushToken(token);
            setNotificationsEnabled(true);
            setPermissionStatus('granted');
          } catch (error) {
            console.error('Unable to register owner push token:', error);
            setNotificationsEnabled(false);
            Alert.alert('Ошибка', 'Не удалось подключить push-уведомления к приглашению владельца.');
          }
        } else {
          setNotificationsEnabled(false);
          Alert.alert('Ошибка', 'Не удалось получить токен уведомлений');
        }
      } else {
        setNotificationsEnabled(false);
        setPermissionStatus('denied');
        Alert.alert('Разрешение отклонено', 'Уведомления не будут работать без разрешения');
      }
    } else {
      setNotificationsEnabled(false);
      // Note: Can't programmatically revoke permissions, user must do it in settings
    }
  };

  const openSettings = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Сбросить всё?',
      'Это удалит все твои приглашения и настройки. Это действие нельзя отменить.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Сбросить',
          style: 'destructive',
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            try {
              await reset();
              Alert.alert('Готово', 'Все данные сброшены');
            } catch (error) {
              console.error('Unable to clear local invitation list:', error);
              Alert.alert('Ошибка', 'Не удалось очистить список приглашений на устройстве');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.background}>
        <FloatingHearts count={4} />
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Настройки</Text>
            <Text style={styles.headerSubtitle}>
              Настрой приложение под себя ✨
            </Text>
          </View>

          {/* Notifications Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔔 Уведомления</Text>

            <View style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <View style={styles.settingIconContainer}>
                    <Text style={styles.settingIcon}>🔔</Text>
                  </View>
                  <View style={styles.settingTexts}>
                    <Text style={styles.settingLabel}>Push-уведомления</Text>
                    <Text style={styles.settingDescription}>
                      Получай уведомления о принятых приглашениях
                    </Text>
                  </View>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={toggleNotifications}
                  trackColor={{ false: Colors.border, true: Colors.pink }}
                  thumbColor={notificationsEnabled ? Colors.pink : Colors.textMuted}
                  disabled={permissionStatus === 'denied'}
                />
              </View>
              {permissionStatus === 'denied' && (
                <TouchableOpacity
                  onPress={openSettings}
                  style={styles.permissionButton}
                >
                  <Text style={styles.permissionButtonText}>Открыть настройки →</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <View style={styles.settingIconContainer}>
                    <Text style={styles.settingIcon}>📳</Text>
                  </View>
                  <View style={styles.settingTexts}>
                    <Text style={styles.settingLabel}>Тактильная обратная связь</Text>
                    <Text style={styles.settingDescription}>
                      Вибрация при нажатиях и анимациях
                    </Text>
                  </View>
                </View>
                <Switch
                  value={hapticsEnabled}
                  onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setHapticsEnabled(v); }}
                  trackColor={{ false: Colors.border, true: Colors.mint }}
                  thumbColor={hapticsEnabled ? Colors.mint : Colors.textMuted}
                />
              </View>
            </View>
          </View>

          {/* General Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚙️ Общее</Text>

            <View style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <View style={styles.settingIconContainer}>
                    <Text style={styles.settingIcon}>🔄</Text>
                  </View>
                  <View style={styles.settingTexts}>
                    <Text style={styles.settingLabel}>Автообновление</Text>
                    <Text style={styles.settingDescription}>
                      Автоматически обновлять список приглашений
                    </Text>
                  </View>
                </View>
                <Switch
                  value={autoRefresh}
                  onValueChange={setAutoRefresh}
                  trackColor={{ false: Colors.border, true: Colors.cream }}
                  thumbColor={autoRefresh ? Colors.creamDark : Colors.textMuted}
                />
              </View>
            </View>
          </View>

          {/* About Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ℹ️ О приложении</Text>

            <View style={styles.settingCard}>
              <TouchableOpacity
                onPress={() => Alert.alert('Версия', 'Romantic Date v1.0.0\nСделано с любовью 💕')}
                style={styles.infoRow}
                activeOpacity={0.8}
              >
                <View style={styles.settingIconContainer}>
                  <Text style={styles.settingIcon}>📱</Text>
                </View>
                <View style={styles.settingTexts}>
                  <Text style={styles.settingLabel}>Версия приложения</Text>
                  <Text style={styles.settingDescription}>1.0.0 (build 1)</Text>
                </View>
                <Text style={styles.chevron}>→</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => Linking.openURL('https://github.com/your-repo')}
                style={styles.infoRow}
                activeOpacity={0.8}
              >
                <View style={styles.settingIconContainer}>
                  <Text style={styles.settingIcon}>💻</Text>
                </View>
                <View style={styles.settingTexts}>
                  <Text style={styles.settingLabel}>Исходный код</Text>
                  <Text style={styles.settingDescription}>Открытый исходный код на GitHub</Text>
                </View>
                <Text style={styles.chevron}>→</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => Linking.openURL('mailto:support@romanticdate.app')}
                style={styles.infoRow}
                activeOpacity={0.8}
              >
                <View style={styles.settingIconContainer}>
                  <Text style={styles.settingIcon}>📧</Text>
                </View>
                <View style={styles.settingTexts}>
                  <Text style={styles.settingLabel}>Поддержка</Text>
                  <Text style={styles.settingDescription}>Напиши нам, если есть вопросы</Text>
                </View>
                <Text style={styles.chevron}>→</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Danger Zone */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚠️ Опасная зона</Text>

            <View style={styles.settingCard}>
              <TouchableOpacity
                onPress={handleReset}
                style={styles.dangerRow}
                activeOpacity={0.8}
              >
                <View style={styles.settingIconContainer}>
                  <Text style={styles.settingIcon}>🗑️</Text>
                </View>
                <View style={styles.settingTexts}>
                  <Text style={[styles.settingLabel, styles.dangerLabel]}>Сбросить все данные</Text>
                  <Text style={styles.settingDescription}>
                    Удалить все приглашения, настройки и историю
                  </Text>
                </View>
                <Text style={styles.dangerChevron}>→</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <LinearGradient colors={[Colors.pink, Colors.mint]} style={styles.footerGradient}>
              <Text style={styles.footerText}>
                Сделано с любовью для особенных моментов 💕
              </Text>
              <Text style={styles.footerVersion}>
                Romantic Date v1.0.0
              </Text>
            </LinearGradient>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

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
  header: {
    marginBottom: Spacing.xl,
  },
  headerTitle: {
    fontSize: Typography.xxxl,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: Typography.md,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.pink,
    fontFamily: Typography.fontFamilyDisplay,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  settingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  settingIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingIcon: {
    fontSize: 20,
  },
  settingTexts: {
    flex: 1,
    gap: 2,
  },
  settingLabel: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
  },
  settingDescription: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
  },
  permissionButton: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.pink + '10',
    alignItems: 'center',
  },
  permissionButtonText: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.pink,
    fontFamily: Typography.fontFamily,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
  },
  dangerLabel: {
    color: Colors.error,
  },
  dangerChevron: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.error,
  },
  chevron: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  footer: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  footerGradient: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  footerText: {
    fontSize: Typography.md,
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  footerVersion: {
    fontSize: Typography.sm,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: Typography.fontFamily,
  },
});