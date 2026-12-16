import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { format, addDays, startOfDay } from 'date-fns';
import { ru } from 'date-fns/locale';

import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../constants/theme';

interface Props {
  selectedDateTime: string | null;
  onChange: (dateTime: string) => void;
  minDate: Date;
  maxDate: Date;
}

const ITEM_HEIGHT = 50;
const VISIBLE_ITEMS = 5;

type WheelItem = number | { value: number; label: string };
type WheelProps<T extends WheelItem> = {
  items: T[];
  selectedValue: number;
  onSelect: (value: number) => void;
  label: string;
  renderItem?: (item: T) => string;
};

export default function DateTimePicker({ selectedDateTime, onChange, minDate, maxDate }: Props) {
  const [date, setDate] = useState<Date>(selectedDateTime ? new Date(selectedDateTime) : new Date());
  const [mode, setMode] = useState<'date' | 'time' | 'datetime'>('datetime');

  // Generate data for wheels
  const years = useMemo(() => {
    const years: number[] = [];
    for (let y = minDate.getFullYear(); y <= maxDate.getFullYear(); y++) {
      years.push(y);
    }
    return years;
  }, [minDate, maxDate]);

  const months = useMemo(() => [
    { value: 0, label: 'Январь' }, { value: 1, label: 'Февраль' },
    { value: 2, label: 'Март' }, { value: 3, label: 'Апрель' },
    { value: 4, label: 'Май' }, { value: 5, label: 'Июнь' },
    { value: 6, label: 'Июль' }, { value: 7, label: 'Август' },
    { value: 8, label: 'Сентябрь' }, { value: 9, label: 'Октябрь' },
    { value: 10, label: 'Ноябрь' }, { value: 11, label: 'Декабрь' },
  ], []);

  const days = useMemo(() => {
    const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  }, [date.getFullYear(), date.getMonth()]);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 12 }, (_, i) => i * 5);

  const handleDateChange = (field: string, value: number) => {
    const newDate = new Date(date);
    switch (field) {
      case 'year': newDate.setFullYear(value); break;
      case 'month': newDate.setMonth(value); break;
      case 'day': newDate.setDate(value); break;
      case 'hour': newDate.setHours(value); break;
      case 'minute': newDate.setMinutes(value); break;
    }

    // Clamp to min/max
    if (newDate < minDate) newDate.setTime(minDate.getTime());
    if (newDate > maxDate) newDate.setTime(maxDate.getTime());

    setDate(newDate);
    onChange(newDate.toISOString());
    Haptics.selectionAsync();
  };

  const Wheel = <T extends WheelItem,>({ items, selectedValue, onSelect, label, renderItem }: WheelProps<T>) => {
    const selectedIndex = items.findIndex(item =>
      typeof item === 'object' ? item.value === selectedValue : item === selectedValue
    );

    return (
      <View style={styles.wheelContainer}>
        <View style={styles.wheelMask} />
        <ScrollView
          style={styles.wheel}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.wheelContent}
        >
          {items.map((item, index) => (
            <TouchableOpacity
              key={typeof item === 'object' ? item.value : item}
              onPress={() => onSelect(typeof item === 'object' ? item.value : item)}
              style={[
                styles.wheelItem,
                index === selectedIndex && styles.wheelItemSelected,
              ]}
            >
              <Text style={[
                styles.wheelItemText,
                index === selectedIndex && styles.wheelItemTextSelected,
              ]}>
                {renderItem ? renderItem(item) : typeof item === 'object' ? item.label : item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.wheelLabel}>{label}</View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Mode tabs */}
      <View style={styles.modeTabs}>
        {(['date', 'time', 'datetime'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            onPress={() => { setMode(m); Haptics.selectionAsync(); }}
            style={[
              styles.modeTab,
              mode === m && styles.modeTabActive,
            ]}
          >
            <Text style={[
              styles.modeTabText,
              mode === m && styles.modeTabTextActive,
            ]}>
              {m === 'date' ? '📅 Дата' : m === 'time' ? '🕐 Время' : '📅🕐 Всё'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Wheels */}
      <View style={styles.wheelsContainer}>
        {mode !== 'time' && (
          <>
            <Wheel
              items={years}
              selectedValue={date.getFullYear()}
              onSelect={(v) => handleDateChange('year', v)}
              label="Год"
              renderItem={(item) => `${item} г.`}
            />
            <Wheel
              items={months}
              selectedValue={date.getMonth()}
              onSelect={(v) => handleDateChange('month', v)}
              label="Месяц"
              renderItem={(item) => item.label}
            />
            <Wheel
              items={days}
              selectedValue={date.getDate()}
              onSelect={(v) => handleDateChange('day', v)}
              label="День"
              renderItem={(item) => String(item)}
            />
          </>
        )}

        {mode !== 'date' && (
          <>
            <Wheel
              items={hours}
              selectedValue={date.getHours()}
              onSelect={(v) => handleDateChange('hour', v)}
              label="Часы"
              renderItem={(item) => String(item).padStart(2, '0')}
            />
            <View style={styles.separator}>:</View>
            <Wheel
              items={minutes}
              selectedValue={date.getMinutes()}
              onSelect={(v) => handleDateChange('minute', v)}
              label="Минуты"
              renderItem={(item) => String(item).padStart(2, '0')}
            />
          </>
        )}
      </View>

      {/* Preview */}
      <View style={styles.preview}>
        <LinearGradient colors={[Colors.pink, Colors.mint]} style={styles.previewGradient}>
          <Text style={styles.previewDate}>
            {format(date, 'EEEE, d MMMM yyyy', { locale: ru })}
          </Text>
          <Text style={styles.previewTime}>
            {format(date, 'HH:mm', { locale: ru })}
          </Text>
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: Colors.cream,
    borderRadius: BorderRadius.lg,
    padding: 4,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  modeTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: Colors.surface,
    ...Shadows.sm,
  },
  modeTabText: {
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
  },
  modeTabTextActive: {
    color: Colors.pink,
  },
  wheelsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: ITEM_HEIGHT * VISIBLE_ITEMS + 40,
    marginBottom: Spacing.md,
  },
  wheelContainer: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: Spacing.xs,
  },
  wheelMask: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    backgroundColor: 'transparent',
  },
  wheel: {
    flex: 1,
  },
  wheelContent: {
    paddingVertical: (ITEM_HEIGHT * VISIBLE_ITEMS) / 2 - ITEM_HEIGHT / 2,
    alignItems: 'center',
  },
  wheelItem: {
    width: '100%',
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BorderRadius.md,
  },
  wheelItemSelected: {
    backgroundColor: Colors.cream,
  },
  wheelItemText: {
    fontSize: Typography.md,
    color: Colors.textLight,
    fontFamily: Typography.fontFamily,
  },
  wheelItemTextSelected: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: Colors.pink,
    fontFamily: Typography.fontFamilyDisplay,
  },
  wheelLabel: {
    position: 'absolute',
    bottom: -20,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: Typography.xs,
    color: Colors.pink,
    fontWeight: '600',
    fontFamily: Typography.fontFamily,
  },
  separator: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.pink,
    marginHorizontal: Spacing.sm,
  },
  preview: {
    marginTop: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  previewGradient: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  previewDate: {
    fontSize: Typography.lg,
    fontWeight: '600',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamilyDisplay,
    marginBottom: Spacing.xs,
  },
  previewTime: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textInverse,
    fontFamily: Typography.fontFamilyDisplay,
  },
});