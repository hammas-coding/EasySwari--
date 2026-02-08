// Cloudinary Configuration
// Get these from your Cloudinary dashboard: https://cloudinary.com/console

export const CLOUDINARY_CONFIG = {
  cloudName: "your_cloud_name", // Replace with your cloud name
  uploadPreset: "your_upload_preset", // Replace with your unsigned upload preset

  // Folder structure in Cloudinary
  folders: {
    profilePhotos: "easysawari/profiles",
    cnicImages: "easysawari/cnic",
    vehiclePhotos: "easysawari/vehicles",
  },

  // Image transformation options (optional)
  transformations: {
    profile: "w_400,h_400,c_fill,q_auto,f_auto",
    cnic: "w_800,h_500,c_fill,q_auto,f_auto",
    vehicle: "w_600,h_400,c_fill,q_auto,f_auto",
  },
};

// Validate configuration
export const validateCloudinaryConfig = () => {
  if (CLOUDINARY_CONFIG.cloudName === "your_cloud_name") {
    console.warn(
      "⚠️ Warning: Please update Cloudinary credentials in src/config/cloudinary.js"
    );
    return false;
  }
  return true;
};
