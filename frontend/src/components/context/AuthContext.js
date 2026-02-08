import React, { createContext, useState, useContext, useEffect, useCallback } from "react";
import { authAPI } from "../services/api";
import { storage } from "../../utils/storage";
import { STORAGE_KEYS } from "../../utils/constants";

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const loadStoredUser = useCallback(async () => {
    try {
      setIsInitializing(true);
      const [storedUser, storedToken] = await Promise.all([
          storage.getItem(STORAGE_KEYS.USER),
          storage.getItem(STORAGE_KEYS.TOKEN)
      ]);

      if (storedUser && storedToken) {
        setUser(storedUser);
        setIsAuthenticated(true);
        console.log("✅ Auto-login successful");
      }
    } catch (error) {
        console.error("Auth initialization error:", error);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    loadStoredUser();
  }, [loadStoredUser]);

  // Registration functions
  const sendOTP = async (email, userData) => {
    try {
      setIsLoading(true);
      const response = await authAPI.sendOTP({ email, userData });
      console.log("✅ OTP sent successfully");
      return {
        success: true,
        message: response.data.message || "OTP sent successfully",
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to send OTP";
      // Error handling moved to component
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOTP = async (email, otp) => {
    try {
      setIsLoading(true);
      const response = await authAPI.verifyOTP({ email, otp });
      const { user: userData, token } = response.data.data;

      await Promise.all([
          storage.setItem(STORAGE_KEYS.USER, userData),
          storage.setItem(STORAGE_KEYS.TOKEN, token)
      ]);

      setUser(userData);
      setIsAuthenticated(true);
      console.log("✅ Account created successfully");

      return {
        success: true,
        message: response.data.message || "Account created successfully",
        user: userData,
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Invalid OTP";
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const resendOTP = async (email) => {
    try {
      setIsLoading(true);
      const response = await authAPI.resendOTP({ email });
      console.log("✅ OTP resent");
      // Success alert handled in component
      return {
        success: true,
        message: response.data.message || "OTP resent successfully",
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to resend OTP";
      
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Forgot Password functions
  const forgotPassword = async (email) => {
    try {
      setIsLoading(true);
      const response = await authAPI.forgotPassword({ email });
      console.log("✅ Password reset OTP sent");
      return {
        success: true,
        message: response.data.message || "Reset code sent to your email",
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to send reset code";
      // Error handling moved to component
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyResetOTP = async (email, otp) => {
    try {
      setIsLoading(true);
      const response = await authAPI.verifyResetOTP({ email, otp });
      console.log("✅ Reset OTP verified");
      return {
        success: true,
        message: response.data.message || "OTP verified successfully",
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Invalid OTP";
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email, newPassword) => {
    try {
      setIsLoading(true);
      const response = await authAPI.resetPassword({ email, newPassword });
      console.log("✅ Password reset successful");
      return {
        success: true,
        message: response.data.message || "Password reset successfully",
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to reset password";
      // Error handling moved to component
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Login
  const login = async (email, password) => {
    try {
      setIsLoading(true);
      const response = await authAPI.login({ email, password });
      const { user: userData, token } = response.data.data;

      await Promise.all([
          storage.setItem(STORAGE_KEYS.USER, userData),
          storage.setItem(STORAGE_KEYS.TOKEN, token)
      ]);

      setUser(userData);
      setIsAuthenticated(true);
      console.log("✅ Login successful");

      return {
        success: true,
        message: "Login successful",
        user: userData,
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Invalid credentials";
      // Error handling moved to component
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await storage.clear();
      setUser(null);
      setIsAuthenticated(false);
      console.log("✅ Logged out");
    } catch (error) {
        console.error("Logout error:", error);
    }
  };

  // Update user data
  const updateUser = async (userData) => {
    try {
      await storage.setItem(STORAGE_KEYS.USER, userData);
      setUser(userData);
      return true;
    } catch (error) {
      console.error("Error updating user data:", error);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        isInitializing,
        sendOTP,
        verifyOTP,
        resendOTP,
        forgotPassword,
        verifyResetOTP,
        resetPassword,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
