import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Animated } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { colors, spacing, fonts, responsiveFontSize, hp } from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";
import { useTheme } from "../context/ThemeContext";

const GlassDateTimePicker = ({ visible, onClose, value, onChange, mode = "datetime", title }) => {
  const { theme, isDarkMode } = useTheme();
  const [selectedDate, setSelectedDate] = useState(value || new Date());
  const [activeTab, setActiveTab] = useState("date"); // 'date' or 'time'

  // Animation values
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Opening animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Closing animation
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const [displayMonth, setDisplayMonth] = useState(selectedDate.getMonth());
  const [displayYear, setDisplayYear] = useState(selectedDate.getFullYear());

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };

  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(displayMonth, displayYear);
    const firstDay = getFirstDayOfMonth(displayMonth, displayYear);
    const days = [];

    // Previous month's trailing days
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Current month's days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  };

  const handleDateSelect = (day) => {
    if (!day) return;
    const newDate = new Date(selectedDate);
    newDate.setFullYear(displayYear);
    newDate.setMonth(displayMonth);
    newDate.setDate(day);
    setSelectedDate(newDate);
  };

  const handleTimeChange = (type, value) => {
    const newDate = new Date(selectedDate);
    if (type === "hour") {
      newDate.setHours(value);
    } else if (type === "minute") {
      newDate.setMinutes(value);
    }
    setSelectedDate(newDate);
  };

  const handleConfirm = () => {
    onChange(selectedDate);
    onClose();
  };

  const isToday = (day) => {
    return (
      day === currentDate.getDate() &&
      displayMonth === currentMonth &&
      displayYear === currentYear
    );
  };

  const isSelected = (day) => {
    return (
      day === selectedDate.getDate() &&
      displayMonth === selectedDate.getMonth() &&
      displayYear === selectedDate.getFullYear()
    );
  };

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <Animated.View
          style={[
            styles.modalContentWrapper,
            {
              transform: [{ scale: scaleAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          <BlurView
            intensity={90}
            tint={isDarkMode ? "dark" : "light"}
            style={[styles.modalContent, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
          >
            <View style={[styles.glassOverlay, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.1)" }]} />
            
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>{title || "Select Date & Time"}</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

          {/* Tabs */}
          {mode === "datetime" && (
            <View style={styles.tabsContainer}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" },
                  activeTab === "date" && { backgroundColor: theme.primary },
                ]}
                onPress={() => setActiveTab("date")}
              >
                <Ionicons name="calendar-outline" size={18} color={activeTab === "date" ? colors.white : theme.textSecondary} />
                <Text style={[styles.tabText, { color: activeTab === "date" ? colors.white : theme.textSecondary }]}>Date</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.tab,
                  { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" },
                  activeTab === "time" && { backgroundColor: theme.primary },
                ]}
                onPress={() => setActiveTab("time")}
              >
                <Ionicons name="time-outline" size={18} color={activeTab === "time" ? colors.white : theme.textSecondary} />
                <Text style={[styles.tabText, { color: activeTab === "time" ? colors.white : theme.textSecondary }]}>Time</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Date Picker */}
          {(mode === "date" || (mode === "datetime" && activeTab === "date")) && (
            <View style={styles.datePickerContainer}>
              {/* Month/Year Selector */}
              <View style={styles.monthYearSelector}>
                <TouchableOpacity
                  onPress={() => {
                    if (displayMonth === 0) {
                      setDisplayMonth(11);
                      setDisplayYear(displayYear - 1);
                    } else {
                      setDisplayMonth(displayMonth - 1);
                    }
                  }}
                >
                  <Ionicons name="chevron-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.monthYearText, { color: theme.text }]}>
                  {months[displayMonth]} {displayYear}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    if (displayMonth === 11) {
                      setDisplayMonth(0);
                      setDisplayYear(displayYear + 1);
                    } else {
                      setDisplayMonth(displayMonth + 1);
                    }
                  }}
                >
                  <Ionicons name="chevron-forward" size={24} color={theme.text} />
                </TouchableOpacity>
              </View>

              {/* Week Days */}
              <View style={styles.weekDaysRow}>
                {weekDays.map((day) => (
                  <Text key={day} style={[styles.weekDayText, { color: theme.textSecondary }]}>
                    {day}
                  </Text>
                ))}
              </View>

              {/* Calendar Grid */}
              <View style={styles.calendarGrid}>
                {generateCalendarDays().map((day, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dayCell,
                      !day && styles.emptyCell,
                      isSelected(day) && { backgroundColor: theme.primary },
                      isToday(day) && !isSelected(day) && { borderWidth: 1, borderColor: theme.primary },
                    ]}
                    onPress={() => handleDateSelect(day)}
                    disabled={!day}
                  >
                    {day && (
                      <Text
                        style={[
                          styles.dayText,
                          { color: theme.text },
                          isSelected(day) && { color: colors.white, fontFamily: fonts.bold },
                        ]}
                      >
                        {day}
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Time Picker */}
          {(mode === "time" || (mode === "datetime" && activeTab === "time")) && (
            <View style={styles.timePickerContainer}>
              <View style={styles.timeScrollContainer}>
                {/* Hours */}
                <View style={styles.timeColumn}>
                  <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>Hour</Text>
                  <ScrollView showsVerticalScrollIndicator={false} style={styles.timeScroll}>
                    {hours.map((hour) => (
                      <TouchableOpacity
                        key={hour}
                        style={[
                          styles.timeItem,
                          selectedDate.getHours() === hour && { backgroundColor: theme.primary },
                        ]}
                        onPress={() => handleTimeChange("hour", hour)}
                      >
                        <Text
                          style={[
                            styles.timeText,
                            { color: theme.text },
                            selectedDate.getHours() === hour && { color: colors.white, fontFamily: fonts.bold },
                          ]}
                        >
                          {hour.toString().padStart(2, "0")}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Minutes */}
                <View style={styles.timeColumn}>
                  <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>Minute</Text>
                  <ScrollView showsVerticalScrollIndicator={false} style={styles.timeScroll}>
                    {minutes.map((minute) => (
                      <TouchableOpacity
                        key={minute}
                        style={[
                          styles.timeItem,
                          selectedDate.getMinutes() === minute && { backgroundColor: theme.primary },
                        ]}
                        onPress={() => handleTimeChange("minute", minute)}
                      >
                        <Text
                          style={[
                            styles.timeText,
                            { color: theme.text },
                            selectedDate.getMinutes() === minute && { color: colors.white, fontFamily: fonts.bold },
                          ]}
                        >
                          {minute.toString().padStart(2, "0")}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </View>
          )}

          {/* Footer */}
          <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmBtnContainer} onPress={handleConfirm}>
              <LinearGradient colors={[theme.primary, theme.secondary]} style={styles.confirmBtn}>
                <Text style={[styles.confirmBtnText, { color: colors.white }]}>Confirm</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </BlurView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContentWrapper: {
    width: "90%",
    maxWidth: 400,
  },
  modalContent: {
    borderRadius: 24,
    padding: 20,
    maxHeight: hp(80),
    borderWidth: 1,
    overflow: "hidden",
    ...shadows.large,
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: responsiveFontSize(18),
    fontFamily: fonts.bold,
  },
  tabsContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  tabText: {
    fontSize: 14,
    fontFamily: fonts.semibold,
  },
  datePickerContainer: {
    marginBottom: 20,
  },
  monthYearSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  monthYearText: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  weekDaysRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  weekDayText: {
    fontSize: 12,
    fontFamily: fonts.semibold,
    width: 40,
    textAlign: "center",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginVertical: 2,
  },
  emptyCell: {
    opacity: 0,
  },
  dayText: {
    fontSize: 14,
    fontFamily: fonts.medium,
  },
  timePickerContainer: {
    marginBottom: 20,
  },
  timeScrollContainer: {
    flexDirection: "row",
    gap: 15,
  },
  timeColumn: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 13,
    fontFamily: fonts.semibold,
    marginBottom: 10,
    textAlign: "center",
  },
  timeScroll: {
    maxHeight: 200,
  },
  timeItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 4,
    alignItems: "center",
  },
  timeText: {
    fontSize: 16,
    fontFamily: fonts.medium,
  },
  modalFooter: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 15,
    borderTopWidth: 1,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelBtnText: {
    fontSize: 15,
    fontFamily: fonts.semibold,
  },
  confirmBtnContainer: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
    ...shadows.medium,
  },
  confirmBtn: {
    paddingVertical: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  confirmBtnText: {
    fontSize: 15,
    fontFamily: fonts.bold,
  },
});

export default GlassDateTimePicker;
