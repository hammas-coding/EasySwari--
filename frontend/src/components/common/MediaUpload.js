import React from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Platform,
  ActivityIndicator
} from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { 
  colors, 
  spacing, 
  responsiveFontSize, 
  isSmallDevice 
} from "../styles/globalStyles";
import { shadows } from "../../utils/shadows";

const MediaUpload = ({ title, isRequired, media, onPress, onRemove, disabled }) => {
  const { theme, isDarkMode } = useTheme();

  return (
    <View style={styles.uploadContainer}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>
        {title} {isRequired && <Text style={styles.required}>*</Text>}
      </Text>
      <TouchableOpacity
        style={[
          styles.uploadButton, 
          media && [styles.uploadButtonFilled, { borderColor: theme.primary }]
        ]}
        onPress={onPress}
        disabled={disabled}
      >
        <BlurView
          intensity={Platform.OS === "ios" ? 60 : 80}
          tint={isDarkMode ? "dark" : "light"}
          style={[
            styles.uploadBlur, 
            { 
              backgroundColor: theme.glassBg, 
              borderColor: theme.glassBorder 
            }
          ]}
        >
          <View style={[styles.uploadGlassOverlay, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.1)" }]} />
          {disabled && !media ? (
            <View style={styles.uploadPlaceholder}>
              <ActivityIndicator size="small" color={theme.primary} />
              <Text style={[styles.uploadSubText, { color: theme.textSecondary }]}>Uploading...</Text>
            </View>
          ) : media ? (
            <View style={styles.uploadedImageContainer}>
              <Image source={{ uri: media.uri }} style={[styles.uploadedImage, !media.uploaded && { opacity: 0.5 }]} />
              {!media.uploaded && (
                <View style={styles.uploadingOverlay}>
                   <ActivityIndicator size="small" color={colors.white} />
                </View>
              )}
              {media.uploaded && (
                 <View style={[styles.uploadedBadge, { backgroundColor: theme.primary }]}>
                    <Ionicons name="checkmark" size={12} color={colors.white} />
                 </View>
              )}
              <TouchableOpacity
                style={[styles.removeButton, { backgroundColor: theme.error }]}
                onPress={onRemove}
                disabled={disabled}
              >
                <Ionicons name="close" size={16} color={colors.white} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Ionicons name="camera-outline" size={32} color={theme.primary} />
              <Text style={[styles.uploadSubText, { color: theme.textSecondary }]}>Tap to upload</Text>
            </View>
          )}
        </BlurView>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  uploadContainer: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: responsiveFontSize(13),
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  required: {
    color: colors.error,
    fontSize: responsiveFontSize(13),
  },
  uploadButton: {
    borderRadius: 14,
    overflow: "hidden",
    minHeight: isSmallDevice ? 100 : 120,
  },
  uploadButtonFilled: {
    borderWidth: 2,
  },
  uploadBlur: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    ...shadows.input,
  },
  uploadGlassOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  uploadPlaceholder: {
    alignItems: "center",
    zIndex: 1,
  },
  uploadSubText: {
    fontSize: responsiveFontSize(13),
    fontWeight: "600",
    marginTop: spacing.xs,
  },
  uploadedImageContainer: {
    position: "relative",
    zIndex: 1,
  },
  uploadedImage: {
    width: isSmallDevice ? 80 : 100,
    height: isSmallDevice ? 80 : 100,
    borderRadius: 8,
    resizeMode: "cover",
  },
  removeButton: {
    position: "absolute",
    top: -8,
    right: -8,
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 8,
  },
  uploadedBadge: {
    position: "absolute",
    bottom: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.white,
    zIndex: 5,
  },
});

export default MediaUpload;
