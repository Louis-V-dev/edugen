import axios from "axios";
import imageCompression from "browser-image-compression"; 
import { apiClient } from "./api";
import type { ApiResponse } from "../types";
import { API_BASE_URL } from "../constants/apiConstants";
import {
  CLOUDINARY_BASE_PATH,
  ERROR_UPLOAD_IMAGE,
  ERROR_DELETE_IMAGE,
  IMAGE_MAX_SIZE_MB,
  IMAGE_MAX_WIDTH_OR_HEIGHT,
} from "../constants/cloudinaryConstant";

const CLOUDINARY_URL = import.meta.env.VITE_CLOUDINARY_URL;
const CLOUDINARY_PRESET = import.meta.env.VITE_CLOUDINARY_PRESET;




export const CloudinaryService = {
  uploadImage: async (file: File, folder?: string): Promise<string> => {
    console.log(CLOUDINARY_URL);
    
    try {
      const compressedFile = await imageCompression(file, {
        maxSizeMB: IMAGE_MAX_SIZE_MB,
        maxWidthOrHeight: IMAGE_MAX_WIDTH_OR_HEIGHT,
        useWebWorker: true,
      });

      const formData = new FormData();
      formData.append("file", compressedFile);
      formData.append("upload_preset", CLOUDINARY_PRESET);
      
      if (folder) {
        formData.append("folder", folder);
      }

      const response = await axios.post(CLOUDINARY_URL, formData);
      return response.data.secure_url as string;
    } catch (error: any) {
      console.error("Cloudinary upload failed:", error);
      console.error("Error response:", error.response?.data);
      throw new Error(error.response?.data?.error?.message || ERROR_UPLOAD_IMAGE);
    }
  },

  deleteImage: async (avatarUrl: string): Promise<ApiResponse<any>> => {
    try {
      const response = await apiClient.delete(`${API_BASE_URL}${CLOUDINARY_BASE_PATH}`, {
        data: { avatarUrl },
      });

      console.log(response.data);
      
      return response.data;
    } catch (error: any) {
      console.error("Delete image failed:", error);
      throw error.response?.data || { message: ERROR_DELETE_IMAGE };
    }
  },
};

export const uploadToCloudinary = (file: File, folder?: string) => CloudinaryService.uploadImage(file, folder);
