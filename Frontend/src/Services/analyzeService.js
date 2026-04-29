import axiosInstance from "./axiosInstance";

export const analyzeResume = async (data) => {
    const response = await axiosInstance.post("/analyze", data);
    return response.data;
};