import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Platform,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSearch } from "../../../hooks/useSearch";
import { 
  colors, 
  spacing, 
  fonts, 
  wp, 
  hp, 
  responsiveFontSize 
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import { useTheme } from "../../context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const chatHistory = [
  {
    id: "1",
    name: "Usama Ali",
    lastMessage: "On my way to your location 🚗",
    time: "10:02 AM",
    unread: 2,
    online: true,
    avatar: "UA",
  },
  {
    id: "2",
    name: "Ahmed Khan",
    lastMessage: "Thank you for the ride!",
    time: "Yesterday",
    unread: 0,
    online: false,
    avatar: "AK",
  },
  {
    id: "3",
    name: "Sara Ali",
    lastMessage: "I've reached the pickup point.",
    time: "Oct 23",
    unread: 0,
    online: false,
    avatar: "SA",
  },
];

const PassengerMessagesScreen = () => {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  
  const { 
    searchQuery, 
    filteredData: filteredHistory, 
    handleSearch 
  } = useSearch(chatHistory, ["name", "lastMessage"]);

  const ChatItem = ({ item }) => (
    <View style={styles.chatItemShadow}>
      <TouchableOpacity 
        onPress={() => router.push({ pathname: "/(passenger)/chat", params: { name: item.name } })}
        activeOpacity={0.7}
      >
        <BlurView 
          intensity={Platform.OS === "ios" ? 80 : 100} 
          tint={isDarkMode ? "dark" : "light"} 
          style={[styles.chatItem, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
        >
          <View style={styles.avatarContainer}>
            <LinearGradient colors={[theme.primary, theme.secondary]} style={styles.avatar}>
              <Text style={styles.avatarText}>{item.avatar}</Text>
            </LinearGradient>
            {item.online && <View style={[styles.onlineDot, { borderColor: isDarkMode ? "#1E293B" : colors.white }]} />}
          </View>

          <View style={styles.chatInfo}>
            <View style={styles.chatHeader}>
              <Text style={[styles.name, { color: theme.text }]}>{item.name}</Text>
              <Text style={[styles.time, { color: theme.textSecondary }]}>{item.time}</Text>
            </View>
            <View style={styles.chatFooter}>
              <Text style={[styles.lastMessage, { color: theme.textSecondary }]} numberOfLines={1}>
                {item.lastMessage}
              </Text>
              {item.unread > 0 && (
                <View style={[styles.unreadBadge, { backgroundColor: theme.primary }]}>
                  <Text style={styles.unreadText}>{item.unread}</Text>
                </View>
              )}
            </View>
          </View>
        </BlurView>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Messages</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <BlurView intensity={60} tint={isDarkMode ? "dark" : "light"} style={[styles.searchContainer, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
            <Ionicons
              name="search-outline"
              size={20}
              color={theme.primary}
              style={styles.searchIcon}
            />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Search conversations..."
              value={searchQuery}
              onChangeText={handleSearch}
              placeholderTextColor={theme.textSecondary}
            />
          </BlurView>
        </View>

        {/* List */}
        <FlatList
          data={filteredHistory}
          renderItem={({ item }) => <ChatItem item={item} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubbles-outline" size={60} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {searchQuery ? "No results found" : "No messages yet"}
              </Text>
            </View>
          )}
        />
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
    fontSize: 24,
    fontFamily: fonts.bold,
  },
  searchSection: {
    paddingHorizontal: wp(6),
    marginBottom: spacing.md,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderRadius: 16,
    height: 50,
    overflow: 'hidden',
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: fonts.regular,
  },
  listContent: {
    paddingHorizontal: wp(6),
    paddingBottom: 100,
  },
  chatItemShadow: {
    marginBottom: 12,
    borderRadius: 20,
    ...shadows.card,
    backgroundColor: 'transparent',
  },
  chatItem: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: colors.white,
    fontSize: 20,
    fontFamily: fonts.bold,
  },
  onlineDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
  },
  chatInfo: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  time: {
    fontSize: 12,
    fontFamily: fonts.regular,
  },
  chatFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 13,
    fontFamily: fonts.medium,
    flex: 1,
    marginRight: 10,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: colors.white,
    fontSize: 10,
    fontFamily: fonts.bold,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
    gap: 15,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: fonts.medium,
  }
});

export default PassengerMessagesScreen;
