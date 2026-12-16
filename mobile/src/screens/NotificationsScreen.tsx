import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, Animated, Easing } from 'react-native';
import LinearGradient from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

import { useInvitationStore } from '../store/invitationStore';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';
import FloatingHearts from '../components/FloatingHearts';

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Только что';
  if (minutes < 60) return `${minutes} мин. назад`;
  if (hours < 24) return `${hours} ч. назад`;
  if (days < 7) return `${days} дн. назад`;
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'invitation_accepted': return '💕';
    case 'invitation_created': return '💌';
    case 'invitation_declined': return '💔';
    case 'reminder': return '⏰';
    default: return '🔔';
  }
};

export default function NotificationsScreen() {
  const { notifications, markNotificationRead, addNotification } = useInvitationStore();
  const [animations, setAnimations] = React.useState<Animated.Value[]>([]);

  useEffect(() => {
    // Initialize animations
    const anims = notifications.map(() => new Animated.Value(0));
    setAnimations(anims);

    // Animate in
    anims.forEach((anim, i) => {
      setTimeout(() => {
        Animated.timing(anim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      }, i * 80);
    });
  }, [notifications.length]);

  const unreadCount = notifications.filter(n => !n.read).length;

  if (notifications.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <FloatingHearts count={4} />
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🔔</Text>
            <Text style={styles.emptyTitle}>Уведомлений пока нет</Text>
            <Text style={styles.emptySubtitle}>
              Когда кто-то примет твоё приглашение,\nты узнаешь об этом первым! ✨
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const renderItem = ({ item, index }: any) => {
    const anim = animations[index];
    const isUnread = !item.read;

    return (
      <Animated.View
        style={[
          styles.notificationItem,
          { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] },
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            if (isUnread) {
              Haptics.selectionAsync();
              markNotificationRead(item.id);
            }
          }}
          activeOpacity={0.8}
          style={styles.notificationTouch}
        >
          <View style={[
            styles.notificationCard,
            isUnread && styles.notificationCardUnread,
          ]}>
            <View style={styles.notificationIconContainer}>
              <View style={[
                styles.notificationIcon,
                { backgroundColor: isUnread ? Colors.pink + '20' : Colors.cream },
              ]}>
                <Text style={styles.notificationIconText}>{getNotificationIcon(item.data?.type)}</Text>
              </View>
              {isUnread && (
                <View style={styles.unreadDot} />
              )}
            </View>

            <View style={styles.notificationContent}>
              <Text style={[
                styles.notificationTitle,
                isUnread && styles.notificationTitleUnread,
              ]}>
                {item.title}
              </Text>
              <Text style={styles.notificationBody} numberOfLines={2}>
                {item.body}
              </Text>
              <Text style={styles.notificationTime}>{formatDate(item.createdAt)}</Text>
            </View>

            {isUnread && (
              <View style={styles.unreadIndicator} />
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Уведомления</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
      </View>

      <FlatList
        data={notifications}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <FloatingHearts count={4} />
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>🔔</Text>
              <Text style={styles.emptyTitle}>Уведомлений пока нет</Text>
              <Text style={styles.emptySubtitle}>
                Когда кто-то примет твоё приглашение,\nты узнаешь об этом первым! ✨
              </Text>
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    backgroundColor: Colors.surface,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: Typography.xxl,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
  },
  unreadBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.pink,
  },
  unreadBadgeText: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  notificationItem: {
    marginBottom: Spacing.xs,
  },
  notificationTouch: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  notificationCardUnread: {
    backgroundColor: Colors.pink + '05',
    borderColor: Colors.pink + '30',
    ...Shadows.md,
  },
  notificationIconContainer: {
    position: 'relative',
    flexShrink: 0,
  },
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationIconText: {
    fontSize: 24,
  },
  unreadDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.pink,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  notificationContent: {
    flex: 1,
    minWidth: 0,
    gap: Spacing.xs,
  },
  notificationTitle: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
  },
  notificationTitleUnread: {
    color: Colors.pink,
  },
  notificationBody: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontFamily: Typography.fontFamily,
    lineHeight: Typography.lineHeightNormal * Typography.sm,
  },
  notificationTime: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    fontFamily: Typography.fontFamily,
  },
  unreadIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    backgroundColor: Colors.pink,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.lg,
    width: '100%',
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: Typography.xl,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: Typography.md,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    lineHeight: Typography.lineHeightNormal * Typography.md,
  },
});