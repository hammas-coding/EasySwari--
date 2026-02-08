import { Platform } from "react-native";
import { colors } from "../components/styles/globalStyles";

export const createShadow = (elevation = 4, color = colors.black) => {
  if (Platform.OS === "ios") {
    const shadowOpacity = Math.min(0.3, elevation * 0.02);
    const shadowRadius = elevation * 0.8;
    const shadowOffset = {
      width: 0,
      height: elevation * 0.5,
    };

    return {
      shadowColor: color,
      shadowOffset,
      shadowOpacity,
      shadowRadius,
    };
  } else {
    return {
      elevation: 0,
    };
  }
};

export const shadows = {
  small: createShadow(2),
  medium: createShadow(4),
  large: createShadow(8),
  xl: createShadow(12),
  card: createShadow(6, colors.black),
  button: createShadow(4, colors.black),
  input: createShadow(2, colors.black),
};
