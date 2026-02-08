import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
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

const MessagesScreen = () => {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");

  // Dummy conversations
  const conversations = [
    {
      id: 1,
      userName: "Uzama Ali",
      avatar: "UA",
      lastMessage: "Thank you for the ride!",
      time: "2 mins ago",
      unread: 2,
      online: true,
    },
    {
      id: 2,
      userName: "Ahmed Khan",
      avatar: "AK",
      lastMessage: "Are you available now?",
      time: "15 mins ago",
      unread: 0,
      online: true,
    },
    {
      id: 3,
      userName: "Sara Ali",
      avatar: "SA",
      lastMessage: "Great service! Thanks",
      time: "1 hour ago",
      unread: 0,
      online: false,
    },
    {
      id: 4,
      userName: "Hassan Raza",
      avatar: "HR",
      lastMessage: "I'm waiting at the location",
      time: "3 hours ago",
      unread: 1,
      online: false,
    },
    {
      id: 5,
      userName: "Fatima Sheikh",
      avatar: "FS",
      lastMessage: "Please arrive in 5 minutes",
      time: "Yesterday",
      unread: 0,
      online: false,
    },
  ];

  const ConversationCard = ({ conversation }) => (
    <View style={styles.cardShadow}>
      <TouchableOpacity
        onPress={() => router.push({
          pathname: "/(driver)/chat",
          params: { id: conversation.id, name: conversation.userName }
        })}
        activeOpacity={0.8}
      >
        <BlurView
          intensity={Platform.OS === "ios" ? 80 : 100}
          tint={isDarkMode ? "dark" : "light"}
          style={[styles.conversationCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
        >
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={[theme.primary, theme.secondary]}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{conversation.avatar}</Text>
            </LinearGradient>
            {conversation.online && <View style={[styles.onlineDot, { borderColor: isDarkMode ? "#1E293B" : colors.white }]} />}
          </View>

          <View style={styles.conversationContent}>
            <View style={styles.conversationHeader}>
              <Text style={[styles.userName, { color: theme.text }]}>{conversation.userName}</Text>
              <Text style={[styles.time, { color: theme.textSecondary }]}>{conversation.time}</Text>
            </View>
            <View style={styles.messageRow}>
              <Text
                style={[
                  styles.lastMessage,
                  { color: theme.textSecondary },
                  conversation.unread > 0 && [styles.unreadMessage, { color: theme.text }],
                ]}
                numberOfLines={1}
              >
                {conversation.lastMessage}
              </Text>
              {conversation.unread > 0 && (
                <LinearGradient
                  colors={[theme.primary, theme.secondary]}
                  style={styles.unreadBadge}
                >
                  <Text style={styles.unreadCount}>{conversation.unread}</Text>
                </LinearGradient>
              )}
            </View>
          </View>
        </BlurView>
      </TouchableOpacity>
    </View>
  );

  const filteredConversations = conversations.filter((conv) =>
    conv.userName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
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
              placeholder="Search messages..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={theme.textSecondary}
            />
          </BlurView>
        </View>

        {/* Conversations List */}
        <FlatList
          data={filteredConversations}
          renderItem={({ item }) => <ConversationCard conversation={item} />}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={[styles.emptyIconContainer, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)" }]}>
                <Ionicons name="chatbubbles-outline" size={48} color={theme.textSecondary} />
              </View>
              <Text style={[styles.emptyText, { color: theme.text }]}>No messages yet</Text>
              <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>Your inbox is empty.</Text>
            </View>
          }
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
    paddingHorizontal: wp(6),
    paddingVertical: spacing.md,
  },
  headerTitle: {
    fontSize: responsiveFontSize(22),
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
    paddingBottom: 120,
  },
  cardShadow: {
    marginBottom: spacing.sm,
    borderRadius: 20,
    ...shadows.small,
    backgroundColor: 'transparent',
  },
  conversationCard: {
    flexDirection: "row",
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  avatarContainer: {
    position: "relative",
    marginRight: 14,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  onlineDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
  },
  conversationContent: {
    flex: 1,
    justifyContent: "center",
    gap: 4,
  },
  conversationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userName: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  time: {
    fontSize: 11,
    fontFamily: fonts.regular,
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  lastMessage: {
    flex: 1,
    fontSize: 13,
    fontFamily: fonts.regular,
  },
  unreadMessage: {
    fontFamily: fonts.semibold,
  },
  unreadBadge: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 22,
    alignItems: "center",
    justifyContent: 'center',
  },
  unreadCount: {
    fontSize: 10,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: hp(15),
    gap: spacing.md,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 18,
    fontFamily: fonts.bold,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: fonts.regular,
  },
});

export default MessagesScreen;
