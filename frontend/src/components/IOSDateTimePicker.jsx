import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, Calendar, Clock } from 'lucide-react';

const ITEM_HEIGHT = 44;
const VISIBLE_ITEMS = 5;
const OVERSCROLL = 2;

function generateYears(start, end) {
  const years = [];
  for (let y = start; y <= end; y++) {
    years.push({ value: y, label: `${y} г.` });
  }
  return years;
}

function generateMonths() {
  return [
    { value: 0, label: 'Январь' }, { value: 1, label: 'Февраль' },
    { value: 2, label: 'Март' }, { value: 3, label: 'Апрель' },
    { value: 4, label: 'Май' }, { value: 5, label: 'Июнь' },
    { value: 6, label: 'Июль' }, { value: 7, label: 'Август' },
    { value: 8, label: 'Сентябрь' }, { value: 9, label: 'Октябрь' },
    { value: 10, label: 'Ноябрь' }, { value: 11, label: 'Декабрь' },
  ];
}

function generateDays(year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    days.push({ value: d, label: `${d}` });
  }
  return days;
}

function generateHours() {
  const hours = [];
  for (let h = 0; h < 24; h++) {
    hours.push({ value: h, label: `${h.toString().padStart(2, '0')}` });
  }
  return hours;
}

function generateMinutes() {
  const minutes = [];
  for (let m = 0; m < 60; m += 5) {
    minutes.push({ value: m, label: `${m.toString().padStart(2, '0')}` });
  }
  return minutes;
}

function PickerColumn({ items, selectedValue, onSelect, label, icon }) {
  const [dragState, setDragState] = useState({
    isDragging: false,
    startY: 0,
    startOffset: 0,
    currentOffset: 0,
    velocity: 0,
  });

  const containerRef = useRef(null);
  const selectedIndex = items.findIndex(item => item.value === selectedValue);
  const targetOffset = -selectedIndex * ITEM_HEIGHT;

  // Snap to selected item
  useEffect(() => {
    if (!dragState.isDragging) {
      // This would be handled by the parent's scroll
    }
  }, [selectedValue, dragState.isDragging]);

  const handleMouseDown = (e) => {
    setDragState({
      isDragging: true,
      startY: e.clientY,
      startOffset: 0,
      currentOffset: 0,
      velocity: 0,
    });
  };

  const handleTouchStart = (e) => {
    setDragState({
      isDragging: true,
      startY: e.touches[0].clientY,
      startOffset: 0,
      currentOffset: 0,
      velocity: 0,
    });
  };

  return (
    <div className="relative flex-1 min-w-0" role="listbox" aria-label={label}>
      {/* Gradient masks */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-white via-white/50 to-transparent z-10 h-1/2 top-0" />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-white via-white/50 to-transparent z-10 h-1/2 bottom-0" />

      {/* Selection highlight */}
      <motion.div
        className="absolute left-2 right-2 h-[44px] top-1/2 -translate-y-1/2 rounded-xl bg-gradient-to-r from-romantic-pink/10 to-romantic-mint/10 border border-romantic-pink/20 pointer-events-none z-5"
        animate={{ boxShadow: ['0 0 0 0 rgba(252,137,172,0)', '0 0 20px -5px rgba(252,137,172,0.3)', '0 0 0 0 rgba(252,137,172,0)'] }}
        transition={{ duration: 2, repeat: Infinity }}
      />

      {/* Items list */}
      <div
        ref={containerRef}
        className="relative z-0"
        style={{
          transform: `translateY(${dragState.currentOffset}px)`,
          transition: dragState.isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        {items.map((item, index) => (
          <motion.div
            key={item.value}
            className={`flex items-center justify-center h-[44px] px-3 text-center ${
              item.value === selectedValue
                ? 'text-romantic-text font-bold text-lg'
                : 'text-romantic-textLight text-base opacity-60'
            }`}
            style={{
              transition: item.value === selectedValue ? 'all 0.3s ease' : 'none',
            }}
            role="option"
            aria-selected={item.value === selectedValue}
          >
            {item.label}
          </motion.div>
        ))}
      </div>

      {/* Label */}
      <div className="absolute bottom-[-28px] left-0 right-0 text-center text-xs text-romantic-pink font-medium">
        {label}
        {icon && <span className="inline-block ml-1">{icon}</span>}
      </div>
    </div>
  );
}

export default function IOSDateTimePicker({ selectedDateTime, onChange, minDate, maxDate }) {
  const [date, setDate] = useState(selectedDateTime ? new Date(selectedDateTime) : new Date());
  const [mode, setMode] = useState('datetime'); // 'date' | 'time' | 'datetime'

  const now = new Date();
  const min = minDate || new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const max = maxDate || new Date(now.getFullYear() + 1, 11, 31);

  // Generate dynamic items based on selected date
  const years = generateYears(min.getFullYear(), max.getFullYear());
  const months = generateMonths();
  const days = generateDays(date.getFullYear(), date.getMonth());
  const hours = generateHours();
  const minutes = generateMinutes();

  const handleDateChange = useCallback((field, value) => {
    const newDate = new Date(date);
    switch (field) {
      case 'year':
        newDate.setFullYear(value);
        break;
      case 'month':
        newDate.setMonth(value);
        break;
      case 'day':
        newDate.setDate(value);
        break;
      case 'hour':
        newDate.setHours(value);
        break;
      case 'minute':
        newDate.setMinutes(value);
        break;
    }

    // Clamp to min/max
    if (newDate < min) newDate.setTime(min.getTime());
    if (newDate > max) newDate.setTime(max.getTime());

    setDate(newDate);
    onChange(newDate.toISOString());
  }, [date, min, max, onChange]);

  const scrollToItem = (containerRef, index) => {
    if (containerRef.current) {
      containerRef.current.style.transform = `translateY(${-index * ITEM_HEIGHT}px)`;
    }
  };

  return (
    <div className="relative">
      {/* Mode tabs */}
      <motion.div
        className="flex gap-2 mb-4 bg-romantic-cream/50 rounded-2xl p-1"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {['date', 'time', 'datetime'].map((m) => (
          <motion.button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${
              mode === m
                ? 'bg-white shadow-soft text-romantic-pink'
                : 'text-romantic-textLight hover:text-romantic-text'
            }`}
            whileTap={{ scale: 0.97 }}
          >
            {m === 'date' && <><Calendar className="w-4 h-4 inline mr-1" />Дата</>}
            {m === 'time' && <><Clock className="w-4 h-4 inline mr-1" />Время</>}
            {m === 'datetime' && 'Дата и время'}
          </motion.button>
        ))}
      </motion.div>

      {/* Picker columns */}
      <div className="flex items-center gap-1 overflow-hidden" style={{ height: `${ITEM_HEIGHT * VISIBLE_ITEMS}px` }}>
        {mode !== 'time' && (
          <>
            <PickerColumn
              items={years}
              selectedValue={date.getFullYear()}
              onSelect={(v) => handleDateChange('year', v)}
              label="Год"
              icon={<Calendar className="w-3 h-3" />}
            />
            <PickerColumn
              items={months}
              selectedValue={date.getMonth()}
              onSelect={(v) => handleDateChange('month', v)}
              label="Месяц"
            />
            <PickerColumn
              items={days}
              selectedValue={date.getDate()}
              onSelect={(v) => handleDateChange('day', v)}
              label="День"
            />
          </>
        )}

        {mode !== 'date' && (
          <>
            <PickerColumn
              items={hours}
              selectedValue={date.getHours()}
              onSelect={(v) => handleDateChange('hour', v)}
              label="Часы"
              icon={<Clock className="w-3 h-3" />}
            />
            <motion.span className="text-romantic-pink text-xl font-bold px-2 select-none">:</motion.span>
            <PickerColumn
              items={minutes}
              selectedValue={date.getMinutes()}
              onSelect={(v) => handleDateChange('minute', v)}
              label="Минуты"
            />
          </>
        )}
      </div>

      {/* Current selection display */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-romantic-pink/10 to-romantic-mint/10 border border-romantic-pink/20 text-center"
      >
        <p className="font-display text-xl font-bold gradient-text">
          {date.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        <p className="text-romantic-textLight flex items-center justify-center gap-2 mt-1">
          <Clock className="w-4 h-4" />
          {date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </motion.div>
    </div>
  );
}