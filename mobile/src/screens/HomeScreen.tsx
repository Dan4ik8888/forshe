import React, { useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, SafeAreaView, RefreshControl, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

import { useInvitationStore } from '../store/invitationStore';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { Colors, Spacing, Typography, Shadows, BorderRadius } from '../constants/theme';
import FloatingHearts from '../components/FloatingHearts';
import InvitationCard from '../components/InvitationCard';
import CreateInvitationButton from '../components/CreateInvitationButton';

export default function HomeScreen() {
  const navigation = useNavigation<CompositeNavigationProp<
    BottomTabNavigationProp<MainTabParamList, 'Home'>,
    NativeStackNavigationProp<RootStackParamList>
  >>();
  const { invitations, loading, error, fetchInvitations } = useInvitationStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    fetchInvitations();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchInvitations();
    setRefreshing(false);
  };

  if (loading && invitations.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Загружаем волшебство... ✨</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.pink]} />}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <FloatingHearts count={5} />
          <BlurView
            intensity={80}
            style={[
              styles.heroCard,
              { backgroundColor: 'rgba(255, 255, 255, 0.7)' },
            ]}
          >
            <LinearGradient
              colors={['transparent', 'rgba(252, 137, 172, 0.05)']}
              style={styles.heroGradient}
            >
              <View style={styles.heroContent}>
                <View style={styles.heroIcon}>
                  <Text style={styles.heroEmoji}>💌</Text>
                </View>
                <Text style={styles.heroTitle}>Романтические приглашения</Text>
                <Text style={styles.heroSubtitle}>
                  Создавай волшебные моменты для любимых людей
                </Text>
              </View>
            </LinearGradient>
          </BlurView>
        </View>

        {/* Create Invitation Button */}
        <CreateInvitationButton
          onPress={() => navigation.navigate('Invitation', { mode: 'create' })}
          style={styles.createButton}
        />

        {/* Invitations List */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Твои приглашения</Text>
            <Text style={styles.sectionCount}>{invitations.length} шт.</Text>
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          )}

          {invitations.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>💫</Text>
              <Text style={styles.emptyTitle}>Пока нет приглашений</Text>
              <Text style={styles.emptySubtitle}>
                Создай первое волшебное приглашение для особого человека
              </Text>
            </View>
          ) : (
            <View style={styles.listContainer}>
              {invitations.map((invitation) => (
                <InvitationCard
                  key={invitation.id}
                  invitation={invitation}
                  onPress={() => navigation.navigate('Invitation', {
                    mode: 'view',
                    invitationId: invitation.id,
                  })}
                />
              ))}
            </View>
          )}
        </View>

        {/* Bottom spacing */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: Typography.lg,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
  },
  heroSection: {
    marginBottom: Spacing.lg,
  },
  heroCard: {
    borderRadius: BorderRadius.xxl,
    overflow: 'hidden',
    ...Shadows.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  heroGradient: {
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
  },
  heroContent: {
    alignItems: 'center',
  },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(252, 137, 172, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  heroEmoji: {
    fontSize: 40,
  },
  heroTitle: {
    fontSize: Typography.xxxl,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  heroSubtitle: {
    fontSize: Typography.md,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    lineHeight: Typography.lineHeightNormal * Typography.md,
  },
  createButton: {
    marginBottom: Spacing.xl,
  },
  sectionContainer: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.xxl,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
  },
  sectionCount: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    backgroundColor: Colors.cream,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  errorContainer: {
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  errorText: {
    fontSize: Typography.sm,
    color: Colors.error,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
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
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: Typography.md,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    textAlign: 'center',
    lineHeight: Typography.lineHeightNormal * Typography.md,
    paddingHorizontal: Spacing.xl,
  },
  listContainer: {
    gap: Spacing.md,
  },
});