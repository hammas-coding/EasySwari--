import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Dimensions,
  Platform,
  Modal,
  Image,
} from "react-native";
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { 
  colors, 
  spacing, 
  fonts, 
  wp, 
  hp, 
  responsiveFontSize 
} from "../../styles/globalStyles";
import { shadows } from "../../../utils/shadows";
import MessageBubble from "../../chat/MessageBubble";
import RideSummaryCard from "../../chat/RideSummaryCard";
import { useTheme } from "../../context/ThemeContext";
import { useAlert } from "../../../context/AlertContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const ChatScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { theme, isDarkMode } = useTheme();
  const { showAlert } = useAlert();
  const [message, setMessage] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [isRideActive, setIsRideActive] = useState(true);
  const scrollViewRef = useRef();

  const passengerName = params.name || "Ali Khan";

  const handleCancelRide = () => {
    showAlert({
      title: "Cancel Ride",
      message: "Are you sure you want to cancel this ride? This action cannot be undone.",
      type: "warning",
      confirmText: "Yes, Cancel",
      cancelText: "No, Keep it",
      onConfirm: () => {
        setIsRideActive(false);
      }
    });
  };

  const handleMenuOption = (option) => {
    setShowMenu(false);
    switch(option) {
      case 'call':
        showAlert({
          title: "Voice Call",
          message: "Initiating encrypted call with passenger...",
          type: "info"
        });
        const callMsg = {
          id: Date.now().toString(),
          text: "📞 Voice Call started",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sender: "me",
          type: 'call'
        };
        setMessages(prev => [...prev, callMsg]);
        break;
      case 'report':
        showAlert({
          title: "Report User",
          message: "Open report submission?",
          type: "warning"
        });
        break;
      case 'block':
        showAlert({
          title: "Block User",
          message: "Are you sure you want to block this user?",
          type: "error",
          confirmText: "Block",
          onConfirm: () => {
              // Block logic here
          }
        });
        break;
    }
  };

  const [messages, setMessages] = useState([
    { id: "1", text: "Hello, where exactly is the pickup?", time: "10:00 AM", sender: "me" },
    { id: "2", text: "I'm standing near the blue gate.", time: "10:01 AM", sender: "passenger" },
    { id: "3", text: "Got it, arriving in 2 mins 🚗", time: "10:02 AM", sender: "me", read: true },
    { id: "4", text: "Thanks!", time: "10:03 AM", sender: "passenger" },
  ]);

  const quickReplies = ["I've arrived 📍", "Stuck in traffic 🚦", "5 mins away ⏳"];

  const handleCameraLaunch = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      showAlert({
        title: "Permission Denied",
        message: "Camera permission is required.",
        type: "error"
      });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.7,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      const type = 'image';
      
      const newMessage = {
        id: Date.now().toString(),
        media: asset.uri,
        mediaType: type,
        text: '',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sender: "me"
      };
      setMessages(prev => [...prev, newMessage]);
    }
  };

  const handleVoiceRecord = () => {
    showAlert({
      title: "Voice Message",
      message: "Simulating recording...",
      type: "info",
      confirmText: "Send (5s)",
      onConfirm: () => {
         const newMessage = {
          id: Date.now().toString(),
          text: "Voice Message",
          duration: "0:05",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sender: "me",
          type: 'voice'
        };
        setMessages(prev => [...prev, newMessage]);
      }
    });
  };

  const sendMessage = () => {
    if (message.trim()) {
      const newMessage = {
        id: Date.now().toString(),
        text: message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sender: "me"
      };
      setMessages([...messages, newMessage]);
      setMessage("");
    }
  };

  return (
    <LinearGradient
      colors={theme.screenGradient}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={[styles.headerName, { color: theme.text }]}>{passengerName}</Text>
            <View style={styles.onlineStatus}>
                <View style={[styles.onlineDot, { backgroundColor: theme.success }]} />
                <Text style={[styles.onlineText, { color: theme.textSecondary }]}>Online</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={() => setShowMenu(!showMenu)}
          >
            <Ionicons name="ellipsis-vertical" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>

        {/* Action Menu Bottom Sheet */}
        <Modal
          visible={showMenu}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowMenu(false)}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity 
              style={styles.overlayClose} 
              activeOpacity={1}
              onPress={() => setShowMenu(false)} 
            />
            <BlurView intensity={95} tint={isDarkMode ? "dark" : "light"} style={styles.modalContent}>
              <View style={[styles.modalIndicator, { backgroundColor: theme.border }]} />
              <Text style={[styles.modalTitle, { color: theme.text }]}>Ride Actions</Text>
              
              <TouchableOpacity 
                style={styles.modalItem}
                onPress={() => handleMenuOption('call')}
              >
                <View style={[styles.modalIcon, { backgroundColor: `${theme.primary}15` }]}>
                    <Ionicons name="call" size={22} color={theme.primary} />
                </View>
                <View style={styles.modalItemTextContent}>
                  <Text style={[styles.modalItemTitle, { color: theme.text }]}>Voice Call</Text>
                  <Text style={[styles.modalItemSub, { color: theme.textSecondary }]}>Call the passenger directly</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.modalItem}
                onPress={() => handleMenuOption('report')}
              >
                <View style={[styles.modalIcon, { backgroundColor: `${colors.warning}15` }]}>
                    <Ionicons name="flag" size={22} color={colors.warning} />
                </View>
                <View style={styles.modalItemTextContent}>
                  <Text style={[styles.modalItemTitle, { color: theme.text }]}>Report Issue</Text>
                  <Text style={[styles.modalItemSub, { color: theme.textSecondary }]}>Report safety or route concerns</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.modalItem}
                onPress={() => handleMenuOption('block')}
              >
                <View style={[styles.modalIcon, { backgroundColor: `${theme.error}15` }]}>
                    <Ionicons name="remove-circle" size={22} color={theme.error} />
                </View>
                <View style={styles.modalItemTextContent}>
                  <Text style={[styles.modalItemTitle, { color: theme.error }]}>Block Passenger</Text>
                  <Text style={[styles.modalItemSub, { color: theme.textSecondary }]}>Stop receiving rides from them</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalCancelBtn, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" }]}
                onPress={() => setShowMenu(false)}
              >
                <Text style={[styles.modalCancelText, { color: theme.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </BlurView>
          </View>
        </Modal>

        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.chatArea}
        >
          <ScrollView
            ref={scrollViewRef}
            onContentSizeChange={() => scrollViewRef.current.scrollToEnd({ animated: true })}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Active Ride Summary Card */}
            <View style={styles.summaryContainer}>
                <RideSummaryCard 
                isRideActive={isRideActive}
                pickupLocation="123 Main St, City"
                dropoffLocation="456 Elm St, City"
                fare="550"
                onViewFull={() => router.push({
                    pathname: "/(driver)/ride-details",
                    params: { passengerName, isBooked: "true" }
                })}
                onCancelRide={handleCancelRide}
                />
            </View>

            {/* Messages */}
            {messages.map((msg) => (
              <MessageBubble 
                key={msg.id} 
                msg={msg} 
                isMe={msg.sender === "me"} 
                otherRoleName="Passenger" 
              />
            ))}
          </ScrollView>

          {/* Quick Replies & Input */}
          <View style={styles.inputContainer}>
            <View style={styles.quickReplyContainer}>
                {quickReplies.map(reply => (
                  <TouchableOpacity 
                    key={reply} 
                    style={[styles.quickReplyChip, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}
                    onPress={() => {
                        setMessage(reply);
                    }}
                  >
                    <Text style={[styles.quickReplyText, { color: theme.primary }]}>{reply}</Text>
                  </TouchableOpacity>
                ))}
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputWrapperShadow}>
                <BlurView intensity={90} tint={isDarkMode ? "dark" : "light"} style={[styles.inputWrapper, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                    <TextInput
                    style={[styles.input, { color: theme.text }]}
                    placeholder="Type a message..."
                    value={message}
                    onChangeText={setMessage}
                    placeholderTextColor={theme.textSecondary}
                    keyboardAppearance={isDarkMode ? "dark" : "light"}
                    multiline
                    />
                    <View style={styles.inputActions}>
                    <TouchableOpacity 
                        style={styles.actionIconBtn}
                        onPress={handleCameraLaunch}
                    >
                        <Ionicons name="camera" size={22} color={theme.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionIconBtn} onPress={handleVoiceRecord}>
                        <Ionicons name="mic" size={22} color={theme.primary} />
                    </TouchableOpacity>
                    </View>
                </BlurView>
              </View>
              
              <TouchableOpacity 
                onPress={sendMessage}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[theme.primary, theme.secondary]}
                  style={styles.sendIconContainer}
                >
                  <Ionicons name="send" size={20} color={colors.white} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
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
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 4,
  },
  headerInfo: {
    alignItems: 'center',
  },
  headerName: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  onlineStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  onlineText: {
    fontSize: 11,
    fontFamily: fonts.medium,
  },
  menuButton: {
    padding: 4,
  },
  chatArea: {
    flex: 1,
  },
  scrollContent: {
    padding: wp(6),
  },
  summaryContainer: {
    marginBottom: 20,
    ...shadows.small,
  },
  inputContainer: {
    padding: wp(6),
    paddingTop: 0,
    backgroundColor: 'transparent',
  },
  quickReplyContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  quickReplyChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickReplyText: {
    fontSize: 11,
    fontFamily: fonts.bold,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputWrapperShadow: {
    flex: 1,
    borderRadius: 27,
    ...shadows.medium,
    backgroundColor: 'transparent',
  },
  inputWrapper: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 27,
    paddingLeft: 20,
    paddingRight: 6,
    borderWidth: 1,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: fonts.medium,
    paddingVertical: 0,
    marginVertical: 0,
  },
  inputActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 5,
  },
  actionIconBtn: {
    padding: 8,
  },
  sendIconContainer: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.medium,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  overlayClose: {
    flex: 1,
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    overflow: 'hidden',
  },
  modalIndicator: {
    width: 40,
    height: 5,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: fonts.bold,
    marginBottom: 20,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 15,
  },
  modalIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalItemTextContent: {
    flex: 1,
    gap: 2,
  },
  modalItemTitle: {
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  modalItemSub: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  modalCancelBtn: {
    marginTop: 10,
    paddingVertical: 15,
    alignItems: 'center',
    borderRadius: 16,
  },
  modalCancelText: {
    fontSize: 15,
    fontFamily: fonts.bold,
  },
});

export default ChatScreen;
