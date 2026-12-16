import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

import { Invitation } from '../store/invitationStore';
import { Colors, Spacing, Typography, Shadows, BorderRadius } from '../constants/theme';

interface Props {
  invitation: Invitation;
  onPress: () => void;
}

export default function InvitationCard({ invitation, onPress }: Props) {
  const [pressAnim] = React.useState(new Animated.Value(0));

  const animatedStyle = {
    transform: [{
      scale: pressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0.98],
      }),
    }],
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return Colors.success;
      case 'declined': return Colors.error;
      case 'completed': return Colors.accent;
      default: return Colors.pink;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'accepted': return 'Принято ✨';
      case 'declined': return 'Отклонено 💔';
      case 'completed': return 'Завершено 💕';
      default: return 'Ожидает... ⏳';
    }
  };

  const statusColor = getStatusColor(invitation.status);

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={() => Animated.timing(pressAnim, { toValue: 1, duration: 100, useNativeDriver: true }).start()}
        onPressOut={() => Animated.timing(pressAnim, { toValue: 0, duration: 100, useNativeDriver: true }).start()}
        activeOpacity={1}
        style={styles.touchable}
      >
        <BlurView
          intensity={80}
          style={[
            styles.card,
            { backgroundColor: 'rgba(255, 255, 255, 0.8)' },
          ]}
        >
          <LinearGradient
            colors={['transparent', `rgba(252, 137, 172, 0.03)`]}
            style={styles.gradientOverlay}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.avatar}>
                <Text style={styles.avatarEmoji}>💌</Text>
              </View>
              <View style={styles.headerInfo}>
                <Text style={styles.recipientName}>Для {invitation.recipientName}</Text>
                <Text style={styles.senderName}>от {invitation.senderName}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
                <Text style={[styles.statusText, { color: statusColor }]}>
                  {getStatusText(invitation.status)}
                </Text>
              </View>
            </View>

            {/* Message */}
            <Text style={styles.message} numberOfLines={2} ellipsizeMode="tail">
              "{invitation.message}"
            </Text>

            {/* Footer */}
            <View style={styles.footer}>
              <View style={styles.footerItem}>
                <Text style={styles.footerIcon}>📅</Text>
                <Text style={styles.footerText}>{formatDate(invitation.createdAt)}</Text>
              </View>
              <View style={styles.footerItem}>
                <Text style={styles.footerIcon}>📍</Text>
                <Text style={styles.footerText} numberOfLines={1}>
                  {invitation.responses.location?.name || 'Место не выбрано'}
                </Text>
              </View>
              {invitation.responses.dateTime && (
                <View style={styles.footerItem}>
                  <Text style={styles.footerIcon}>⏰</Text>
                  <Text style={styles.footerText}>
                    {new Date(invitation.responses.dateTime).toLocaleDateString('ru-RU', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </Text>
                </View>
              )}
            </View>
          </LinearGradient>
        </BlurView>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  touchable: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  card: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  gradientOverlay: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 20,
  },
  headerInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  recipientName: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
  },
  senderName: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: Typography.xs,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  message: {
    fontSize: Typography.md,
    color: Colors.textSecondary,
    fontFamily: Typography.fontFamily,
    lineHeight: Typography.lineHeightNormal * Typography.md,
    marginBottom: Spacing.md,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  footerIcon: {
    fontSize: Typography.sm,
  },
  footerText: {
    fontSize: Typography.xs,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
  },
});