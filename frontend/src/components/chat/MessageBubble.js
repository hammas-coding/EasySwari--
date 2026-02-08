import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";
import { useTheme } from "../context/ThemeContext";

const MessageBubble = ({ msg, isMe, otherRoleName = "Other" }) => {
  const { theme, isDarkMode } = useTheme();
  const isOther = msg.sender !== "me";

  return (
    <View 
      style={[
        styles.messageWrapper, 
        isMe ? styles.myMessageWrapper : styles.otherMessageWrapper
      ]}
    >
      <LinearGradient
        colors={isMe ? [theme.primary, theme.secondary] : (isDarkMode ? ["#1E293B", "#0F172A"] : ["#FFF", "#F8FAFC"])}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.messageBubble,
          isMe ? styles.myBubble : [styles.otherBubble, { borderColor: theme.border }],
          msg.media && styles.mediaBubble
        ]}
      >
        {msg.media && msg.mediaType === 'image' && (
          <Image source={{ uri: msg.media }} style={styles.messageImage} />
        )}
        {msg.media && msg.mediaType === 'video' && (
          <View style={styles.videoPlaceholder}>
              <Ionicons name="play-circle" size={40} color={colors.white} />
              <Text style={styles.videoText}>Video Message</Text>
          </View>
        )}
        {msg.type === 'voice' ? (
           <View style={styles.voiceBubble}>
              <Ionicons name="play" size={20} color={isMe ? colors.white : theme.primary} />
              <View style={styles.voiceTrack}>
                 <View style={[styles.voiceProgress, { backgroundColor: isMe ? 'rgba(255,255,255,0.5)' : (isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)') }]} />
              </View>
              <Text style={[styles.voiceDuration, { color: isMe ? colors.white : theme.text }]}>{msg.duration}</Text>
           </View>
        ) : (
          msg.text ? (
            <Text style={[
                styles.messageText,
                isMe ? styles.myText : [styles.otherText, { color: theme.text }],
                msg.type === 'call' && [styles.callText, { color: theme.primary }]
            ]}>
              {msg.text}
            </Text>
          ) : null
        )}
        <View style={styles.messageFooter}>
          <Text style={[
              styles.messageTime,
              isMe ? styles.myTime : [styles.otherTime, { color: theme.textSecondary }]
          ]}>
              {msg.time}
          </Text>
          {isOther && msg.read && (
              <View style={styles.readTicks}>
                  <Ionicons name="checkmark-done" size={14} color={theme.primary} />
              </View>
          )}
          {isMe && (
              <View style={styles.readTicks}>
                  <Ionicons name="checkmark-done" size={12} color="rgba(255,255,255,0.6)" />
              </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  messageWrapper: {
    marginBottom: 15,
    maxWidth: '80%',
  },
  myMessageWrapper: {
    alignSelf: 'flex-end',
  },
  otherMessageWrapper: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    padding: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  myBubble: {
    borderBottomRightRadius: 4,
    ...shadows.small,
  },
  otherBubble: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    ...shadows.small,
  },
  messageText: {
    fontSize: 15,
    fontFamily: fonts.medium,
    lineHeight: 20,
  },
  myText: {
    color: colors.white,
  },
  otherText: {
    // color handled by theme
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
    gap: 5,
  },
  messageTime: {
    fontSize: 10,
    fontFamily: fonts.regular,
  },
  myTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  otherTime: {
    // color handled by theme
  },
  readTicks: {
    marginLeft: 2,
  },
  voiceBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 120,
  },
  voiceTrack: {
    flex: 1,
    height: 3,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  voiceProgress: {
    width: '40%',
    height: '100%',
  },
  voiceDuration: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  callText: {
    fontStyle: 'italic',
  },
  messageImage: {
    width: 200,
    height: 150,
    borderRadius: 12,
  },
  videoPlaceholder: {
    width: 200,
    height: 150,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  videoText: {
    color: colors.white,
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  mediaBubble: {
    padding: 6,
  }
});

export default MessageBubble;
