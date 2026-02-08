import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { LineChart } from "react-native-chart-kit";
import {
  colors,
  spacing,
  wp,
  hp,
  responsiveFontSize,
  fonts,
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import { useTheme } from "../../context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const EarningsReportScreen = () => {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState("Weekly");

  const chartData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        data: [2500, 3200, 2100, 4500, 3800, 5200, 6100],
        color: (opacity = 1) => isDarkMode ? `rgba(0, 217, 192, ${opacity})` : `rgba(0, 217, 192, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  const transactions = [
    {
      id: "1",
      type: "Ride Income",
      customer: "Uzama Ali",
      amount: "PKR 550",
      time: "Today, 10:30 AM",
      status: "Completed",
    },
    {
      id: "2",
      type: "Ride Income",
      customer: "Ahmed Khan",
      amount: "PKR 820",
      time: "Today, 09:15 AM",
      status: "Completed",
    },
    {
      id: "3",
      type: "Bonus",
      customer: "Weekly Target",
      amount: "PKR 1,500",
      time: "Yesterday, 08:00 PM",
      status: "Completed",
    },
    {
      id: "4",
      type: "Ride Income",
      customer: "Sara Ali",
      amount: "PKR 450",
      time: "Yesterday, 04:30 PM",
      status: "Completed",
    },
    {
      id: "5",
      type: "Ride Income",
      customer: "Hassan Raza",
      amount: "PKR 1,200",
      time: "Yesterday, 02:20 PM",
      status: "Completed",
    },
  ];

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backButton, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
          >
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Earnings Report</Text>
          <TouchableOpacity style={styles.optionsButton}>
            <Ionicons name="download-outline" size={24} color={theme.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Summary Cards */}
          <View style={styles.summaryContainer}>
            <LinearGradient
              colors={[theme.primary, theme.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mainEarningCard}
            >
              <Text style={styles.mainEarningLabel}>Total Balance</Text>
              <Text style={styles.mainEarningValue}>PKR 42,850</Text>
              <View style={styles.mainEarningTrend}>
                <Ionicons name="trending-up" size={16} color="#FFF" />
                <Text style={styles.trendTextWhite}>+15.4% from last week</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Time Filter Tabs */}
          <View style={styles.tabContainer}>
            {["Daily", "Weekly", "Monthly"].map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.tab,
                  { backgroundColor: theme.glassBg, borderColor: theme.glassBorder },
                  activeTab === tab && [styles.activeTab, { backgroundColor: theme.primary, borderColor: theme.primary }],
                ]}
                onPress={() => setActiveTab(tab)}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: theme.textSecondary },
                    activeTab === tab && styles.activeTabText,
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Detailed Chart */}
          <View style={styles.chartSection}>
            <View style={styles.chartCardShadow}>
                <BlurView 
                    intensity={Platform.OS === "ios" ? 80 : 100} 
                    tint={isDarkMode ? "dark" : "light"} 
                    style={[styles.chartCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                >
                <View style={styles.chartHeader}>
                    <Text style={[styles.chartTitle, { color: theme.text }]}>Earnings Overview</Text>
                    <Text style={[styles.chartSubtitle, { color: theme.textSecondary }]}>Oct 18 - Oct 24</Text>
                </View>
                <LineChart
                    data={chartData}
                    width={SCREEN_WIDTH - wp(12) - 40}
                    height={220}
                    bezier
                    chartConfig={{
                    backgroundColor: "transparent",
                    backgroundGradientFrom: isDarkMode ? theme.glassBg : "rgba(255, 255, 255, 0)",
                    backgroundGradientTo: isDarkMode ? theme.glassBg : "rgba(255, 255, 255, 0)",
                    decimalPlaces: 0,
                    color: (opacity = 1) => isDarkMode ? `rgba(0, 217, 192, ${opacity})` : `rgba(0, 217, 192, ${opacity})`,
                    labelColor: (opacity = 1) => isDarkMode ? `rgba(255, 255, 255, ${opacity * 0.7})` : `rgba(107, 114, 128, ${opacity})`,
                    propsForDots: {
                        r: "4",
                        strokeWidth: "2",
                        stroke: theme.primary,
                    },
                    propsForBackgroundLines: {
                        strokeDasharray: "", // solid background lines
                        stroke: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
                    },
                    }}
                    style={styles.chart}
                    withInnerLines={true}
                    withOuterLines={false}
                    withVerticalLines={false}
                />
                </BlurView>
            </View>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statsRow}>
              <View style={styles.statCardContainer}>
                <BlurView 
                    intensity={Platform.OS === "ios" ? 80 : 100} 
                    tint={isDarkMode ? "dark" : "light"}
                    style={[styles.smallStatCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                >
                    <Ionicons name="car-outline" size={20} color={theme.primary} />
                    <Text style={[styles.smallStatValue, { color: theme.text }]}>124</Text>
                    <Text style={[styles.smallStatLabel, { color: theme.textSecondary }]}>Rides</Text>
                </BlurView>
              </View>
              <View style={styles.statCardContainer}>
                <BlurView 
                    intensity={Platform.OS === "ios" ? 80 : 100} 
                    tint={isDarkMode ? "dark" : "light"}
                    style={[styles.smallStatCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                >
                    <Ionicons name="time-outline" size={20} color={theme.secondary} />
                    <Text style={[styles.smallStatValue, { color: theme.text }]}>42h</Text>
                    <Text style={[styles.smallStatLabel, { color: theme.textSecondary }]}>Online</Text>
                </BlurView>
              </View>
              <View style={styles.statCardContainer}>
                <BlurView 
                    intensity={Platform.OS === "ios" ? 80 : 100} 
                    tint={isDarkMode ? "dark" : "light"}
                    style={[styles.smallStatCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                >
                    <Ionicons name="star-outline" size={20} color="#FFAD33" />
                    <Text style={[styles.smallStatValue, { color: theme.text }]}>4.9</Text>
                    <Text style={[styles.smallStatLabel, { color: theme.textSecondary }]}>Rating</Text>
                </BlurView>
              </View>
            </View>
          </View>

          {/* Transactions List */}
          <View style={styles.transactionsSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Activity</Text>
            {transactions.map((item) => (
              <View key={item.id} style={styles.transactionShadow}>
                  <BlurView 
                    intensity={Platform.OS === "ios" ? 80 : 100} 
                    tint={isDarkMode ? "dark" : "light"} 
                    style={[styles.transactionItem, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                  >
                    <View style={[styles.transactionIcon, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.8)" }]}>
                    <Ionicons 
                        name={item.type === "Bonus" ? "gift-outline" : "car-outline"} 
                        size={22} 
                        color={item.type === "Bonus" ? theme.secondary : theme.primary} 
                    />
                    </View>
                    <View style={styles.transactionInfo}>
                    <Text style={[styles.transactionType, { color: theme.textSecondary }]}>{item.type}</Text>
                    <Text style={[styles.transactionName, { color: theme.text }]}>{item.customer}</Text>
                    <Text style={[styles.transactionTime, { color: theme.textSecondary }]}>{item.time}</Text>
                    </View>
                    <View style={styles.transactionAmount}>
                    <Text style={[styles.amountText, { color: theme.success }]}>{item.amount}</Text>
                    <Text style={[styles.statusText, { color: theme.textSecondary }]}>{item.status}</Text>
                    </View>
                </BlurView>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(6),
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: fonts.bold,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  summaryContainer: {
    paddingHorizontal: wp(6),
    marginTop: 10,
  },
  mainEarningCard: {
    padding: 25,
    borderRadius: 28,
    ...shadows.large,
  },
  mainEarningLabel: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: "rgba(255,255,255,0.8)",
  },
  mainEarningValue: {
    fontSize: 32,
    fontFamily: fonts.bold,
    color: "#FFF",
    marginVertical: 8,
  },
  mainEarningTrend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trendTextWhite: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: "#FFF",
  },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: wp(6),
    marginTop: 25,
    gap: 10,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  activeTab: {
    borderWidth: 1,
  },
  tabText: {
    fontSize: 13,
    fontFamily: fonts.semibold,
  },
  activeTabText: {
    color: "#FFF",
  },
  chartSection: {
    paddingHorizontal: wp(6),
    marginTop: 20,
  },
  chartCardShadow: {
    borderRadius: 24,
    ...shadows.medium,
    backgroundColor: 'transparent',
  },
  chartCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  chartHeader: {
    marginBottom: 15,
  },
  chartTitle: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  chartSubtitle: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  chart: {
    marginLeft: -20,
  },
  statsGrid: {
    paddingHorizontal: wp(6),
    marginTop: 20,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCardContainer: {
    flex: 1,
    borderRadius: 18,
    ...shadows.small,
    backgroundColor: 'transparent',
  },
  smallStatCard: {
    borderRadius: 18,
    padding: 15,
    alignItems: "center",
    borderWidth: 1,
    overflow: 'hidden',
  },
  smallStatValue: {
    fontSize: 16,
    fontFamily: fonts.bold,
    marginTop: 8,
  },
  smallStatLabel: {
    fontSize: 11,
    fontFamily: fonts.regular,
  },
  transactionsSection: {
    paddingHorizontal: wp(6),
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: fonts.bold,
    marginBottom: 15,
  },
  transactionShadow: {
    borderRadius: 20,
    marginBottom: 12,
    ...shadows.small,
    backgroundColor: 'transparent',
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  transactionInfo: {
    flex: 1,
    marginLeft: 15,
  },
  transactionType: {
    fontSize: 11,
    fontFamily: fonts.bold,
    textTransform: "uppercase",
  },
  transactionName: {
    fontSize: 15,
    fontFamily: fonts.semibold,
  },
  transactionTime: {
    fontSize: 11,
    fontFamily: fonts.regular,
  },
  transactionAmount: {
    alignItems: "flex-end",
  },
  amountText: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  statusText: {
    fontSize: 11,
    fontFamily: fonts.medium,
  },
});

export default EarningsReportScreen;
