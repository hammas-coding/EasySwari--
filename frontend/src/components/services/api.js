import axios from "axios";
import { storage } from "../../utils/storage";
import { API_BASE_URL, STORAGE_KEYS } from "../../utils/constants";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    try {
      console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);

      const token = await storage.getItem(STORAGE_KEYS.TOKEN);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // Silent error
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    if (error.response?.status) {
      console.log(
        `⚠️ ${error.response.status} - ${error.config?.url || "Request failed"}`
      );
    } else if (!error.response) {
      console.log(`⚠️ Network error`);
    }

    if (error.response?.status === 401) {
      await storage.removeItem(STORAGE_KEYS.TOKEN);
      await storage.removeItem(STORAGE_KEYS.USER);
    }

    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (userData) => api.post("/auth/register", userData),
  login: (credentials) => api.post("/auth/login", credentials),
  getProfile: () => api.get("/auth/me"),

  // Registration OTP
  sendOTP: (data) => {
    console.log("📧 Sending registration OTP to:", data.email);
    return api.post("/auth/send-otp", data);
  },
  verifyOTP: (data) => {
    console.log("🔐 Verifying registration OTP for:", data.email);
    return api.post("/auth/verify-otp", data);
  },
  resendOTP: (data) => {
    console.log("🔄 Resending registration OTP to:", data.email);
    return api.post("/auth/resend-otp", data);
  },

  // Forgot Password
  forgotPassword: (data) => {
    console.log("🔑 Requesting password reset for:", data.email);
    return api.post("/auth/forgot-password", data);
  },
  verifyResetOTP: (data) => {
    console.log("🔐 Verifying reset OTP for:", data.email);
    return api.post("/auth/verify-reset-otp", data);
  },
  resetPassword: (data) => {
    console.log("🔄 Resetting password for:", data.email);
    return api.post("/auth/reset-password", data);
  },
};

// User API calls
export const userAPI = {
  updateProfile: (data) => api.put("/users/profile", data),
  switchMode: (mode) => api.put("/users/switch-mode", { mode }),
  updateLocation: (location) => api.put("/users/location", location),
  changePassword: (data) => api.put("/users/change-password", data),
  addSavedLocation: (data) => api.post("/users/saved-locations", data),
  updateSavedLocation: (id, data) => api.put(`/users/saved-locations/${id}`, data),
  deleteSavedLocation: (id) => api.delete(`/users/saved-locations/${id}`),
  updateVehicleDetails: (data) => api.put("/users/vehicle", data),
  updateOfficialDocuments: (data) => api.put("/users/documents", data),
  getProfile: () => api.get("/users/profile"),
};

// Ride API calls
export const rideAPI = {
  // Create a new ride
  create: (rideData) => {
    console.log("🚗 Creating new ride");
    return api.post("/rides", rideData);
  },

  // Get upcoming rides for driver
  getUpcoming: () => {
    console.log("📅 Fetching upcoming rides");
    return api.get("/rides/driver/upcoming");
  },

  // Get ride history for driver
  getHistory: (params = {}) => {
    const queryParams = new URLSearchParams();
    
    if (params.status && params.status !== "All") {
      queryParams.append("status", params.status);
    }
    if (params.sortBy) {
      queryParams.append("sortBy", params.sortBy);
    }
    if (params.search) {
      queryParams.append("search", params.search);
    }

    const url = `/rides/driver/history${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    console.log("📜 Fetching ride history with filters:", params);
    return api.get(url);
  },

  // Get all rides for driver
  getAll: () => {
    console.log("📋 Fetching all rides");
    return api.get("/rides/driver/all");
  },

  // Get single ride by ID
  getById: (rideId) => {
    console.log("🔍 Fetching ride:", rideId);
    return api.get(`/rides/${rideId}`);
  },

  // Update ride
  update: (rideId, updateData) => {
    console.log("✏️ Updating ride:", rideId);
    return api.put(`/rides/${rideId}`, updateData);
  },

  // Cancel ride
  cancel: (rideId) => {
    console.log("❌ Cancelling ride:", rideId);
    return api.delete(`/rides/${rideId}`);
  },

  // Search available rides for passengers
  search: (searchParams) => {
    // console.log("🔍 Searching rides with params:", searchParams);
    return api.post("/rides/search", searchParams);
  },
};

// Vehicle API
export const vehicleAPI = {
  getOrCreate: () => {
    console.log("🚗 Getting or creating vehicle");
    return api.get("/vehicles/my-vehicle");
  },
  create: (data) => {
    console.log("➕ Creating vehicle");
    return api.post("/vehicles", data);
  },
  update: (id, data) => {
    console.log("✏️ Updating vehicle:", id);
    return api.put(`/vehicles/${id}`, data);
  },
  delete: (id) => {
    console.log("🗑️ Deleting vehicle:", id);
    return api.delete(`/vehicles/${id}`);
  },
};

// Booking API
export const bookingAPI = {
  create: (data) => {
    console.log("🎟️ Creating booking");
    return api.post("/bookings", data);
  },
  getMyBookings: () => {
    console.log("📋 Getting my bookings");
    return api.get("/bookings/my-bookings");
  },
};

export default api;

