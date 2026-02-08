const CLOUDINARY_CLOUD_NAME = "dzgdkluzi";
const CLOUDINARY_UPLOAD_PRESET = "EasySawari";

export const uploadToCloudinary = async (imageUri, folder = "easysawari") => {
  try {
    const formData = new FormData();

    const uriParts = imageUri.split(".");
    const fileType = uriParts[uriParts.length - 1];

    formData.append("file", {
      uri: imageUri,
      type: `image/${fileType}`,
      name: `upload_${Date.now()}.${fileType}`,
    });

    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", folder);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      }
    );

    const data = await response.json();

    if (response.ok && data.secure_url) {
      console.log("✅ Image uploaded successfully:", data.secure_url);
      return data.secure_url;
    } else {
      throw new Error(data.error?.message || "Upload failed");
    }
  } catch (error) {
    console.error("❌ Cloudinary upload error:", error);
    throw new Error(`Failed to upload image: ${error.message}`);
  }
};

export const uploadMultipleToCloudinary = async (images) => {
  try {
    const uploadPromises = images.map(({ uri, folder }) =>
      uploadToCloudinary(uri, folder)
    );
    return await Promise.all(uploadPromises);
  } catch (error) {
    console.error("Multiple upload error:", error);
    throw error;
  }
};

export const getPublicIdFromUrl = (url) => {
  try {
    const parts = url.split("/");
    const filename = parts[parts.length - 1];
    const publicId = filename.split(".")[0];
    return publicId;
  } catch (error) {
    console.error("Error extracting public ID:", error);
    return null;
  }
};
