import axios from "axios";
import imageCompression from "browser-image-compression";

const API_URL = import.meta.env.VITE_BACKEND_URL;

// Feltöltés
export const uploadImage = async (file) => {
    try {
        const compressed = await imageCompression(file, {
            maxSizeMB: 1,
            maxWidthOrHeight: 800,
            useWebWorker: true
        });

        const formData = new FormData();
        formData.append("image", compressed, file.name);

        const res = await axios.post(`${API_URL}/upload`, formData);

        return res.data; 
    } catch (error) {
        console.error("Upload failed:", error);
        throw error;
    }
};

// Törlés
export const deleteImage = async (public_id) => {
    try {
        const res = await axios.post(`${API_URL}/delete-image`, { public_id });
        return res.data;
    } catch (error) {
        console.error("A fotó törlése nem sikerült!", error);
        throw error;
    }
};