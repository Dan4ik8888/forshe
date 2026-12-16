import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { Location } from '../store/invitationStore';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';

interface Props {
  locations: Location[];
  selectedLocation: Location | null;
  onSelect: (location: Location) => void;
}

const CATEGORY_ICONS = {
  romantic: '💖',
  other: '✨',
};
type LocationCategory = keyof typeof CATEGORY_ICONS;

export default function LocationSelector({ locations, selectedLocation, onSelect }: Props) {
  const [expandedCategories, setExpandedCategories] = useState<Record<LocationCategory, boolean>>({
    romantic: true,
    other: false,
  });

  const romanticLocations = locations.filter(l => l.romantic && l.id !== 'custom');
  const otherLocations = locations.filter(l => !l.romantic && l.id !== 'custom');
  const customLocation = locations.find(l => l.id === 'custom');

  const toggleCategory = (category: LocationCategory) => {
    Haptics.selectionAsync();
    setExpandedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const renderLocationCard = (location: Location, index: number) => {
    const isSelected = selectedLocation?.id === location.id;

    return (
      <Animated.View
        key={location.id}
        style={[
          styles.locationCard,
          isSelected && styles.locationCardSelected,
        ]}
      >
        <TouchableOpacity
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onSelect(location); }}
          activeOpacity={0.9}
          style={styles.touchable}
        >
          <View style={styles.locationContent}>
            <View style={[
              styles.locationIcon,
              isSelected && styles.locationIconSelected,
            ]}>
              <Text style={styles.iconText}>{location.icon}</Text>
              {location.romantic && (
                <View style={styles.romanticBadge}>
                  <Text style={styles.romanticBadgeText}>❤️</Text>
                </View>
              )}
            </View>

            <View style={styles.locationInfo}>
              <Text style={[
                styles.locationName,
                isSelected && styles.locationNameSelected,
              ]}>
                {location.name}
              </Text>
              {location.address && (
                <Text style={styles.locationAddress}>
                  📍 {location.address}
                </Text>
              )}
            </View>

            {isSelected && (
              <View style={styles.checkmark}>
                <Text style={styles.checkmarkText}>✓</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Ripple effect */}
        <Animated.View
          style={[
            styles.ripple,
            isSelected && styles.rippleVisible,
          ]}
        />
      </Animated.View>
    );
  };

  const renderCategory = (category: LocationCategory, items: Location[], title: string, icon: string) => {
    if (items.length === 0) return null;
    const isExpanded = expandedCategories[category];

    return (
      <View key={category} style={styles.categoryContainer}>
        <TouchableOpacity
          onPress={() => toggleCategory(category)}
          style={styles.categoryHeader}
          activeOpacity={0.9}
        >
          <View style={styles.categoryHeaderContent}>
            <Text style={styles.categoryIcon}>{icon}</Text>
            <View>
              <Text style={styles.categoryTitle}>{title}</Text>
              <Text style={styles.categoryCount}>{items.length} вариантов</Text>
            </View>
          </View>
          <Animated.View
            style={[
              styles.chevron,
              { transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] },
            ]}
          >
            <Text style={styles.chevronText}>▼</Text>
          </Animated.View>
        </TouchableOpacity>

        {isExpanded && (
          <Animated.View style={styles.categoryContent}>
            {items.map((loc, i) => renderLocationCard(loc, i))}
          </Animated.View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderCategory('romantic', romanticLocations, 'Романтичные места', '💖')}
      {renderCategory('other', otherLocations, 'Другие места', '✨')}

      {customLocation && (
        <TouchableOpacity
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onSelect(customLocation); }}
          style={styles.customLocationCard}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={[Colors.cream, Colors.pink + '30']}
            style={styles.customLocationGradient}
          >
            <View style={styles.customLocationContent}>
              <View style={styles.customLocationIcon}>
                <Text style={styles.iconText}>{customLocation.icon}</Text>
              </View>
              <View style={styles.customLocationInfo}>
                <Text style={styles.customLocationName}>{customLocation.name}</Text>
                <Text style={styles.customLocationHint}>Ввести своё место ✍️</Text>
              </View>
              <View style={styles.plusIcon}>
                <Text style={styles.plusText}>+</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
  },
  categoryContainer: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    backgroundColor: Colors.cream + '50',
  },
  categoryHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryTitle: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
  },
  categoryCount: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
  },
  chevron: {
    padding: Spacing.xs,
  },
  chevronText: {
    fontSize: 16,
    color: Colors.pink,
    fontWeight: '600',
  },
  categoryContent: {
    padding: Spacing.sm,
  },
  locationCard: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  locationCardSelected: {
    backgroundColor: Colors.pink + '10',
    borderWidth: 2,
    borderColor: Colors.pink,
  },
  touchable: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  locationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  locationIcon: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  locationIconSelected: {
    backgroundColor: Colors.pink + '20',
  },
  iconText: {
    fontSize: 24,
  },
  romanticBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.pink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  romanticBadgeText: {
    fontSize: 10,
  },
  locationInfo: {
    flex: 1,
    minWidth: 0,
  },
  locationName: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
  },
  locationNameSelected: {
    color: Colors.pink,
  },
  locationAddress: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    marginTop: 2,
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.mint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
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
    backgroundColor: Colors.pink + '20',
    opacity: 0,
  },
  rippleVisible: {
    opacity: 1,
  },

  customLocationCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  customLocationGradient: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  customLocationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customLocationIcon: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.sm,
  },
  customLocationInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  customLocationName: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: Colors.text,
    fontFamily: Typography.fontFamilyDisplay,
  },
  customLocationHint: {
    fontSize: Typography.sm,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
    marginTop: 2,
  },
  plusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.pink + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusText: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.pink,
  },
});