import axiosInstance from '../api/axios';

export const createReport = async (reportData) => {
    try {
        const response = await axiosInstance.post('/reports', reportData);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
};

export const getAllReports = async () => {
    try {
        const response = await axiosInstance.get('/reports');
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
};

export const getReportById = async (id) => {
    try {
        const response = await axiosInstance.get(`/reports/${id}`);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
};

export const updateReportStatus = async (id, status) => {
    try {
        const response = await axiosInstance.put(`/reports/${id}`, { status });
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
};

export const deleteReport = async (id) => {
    try {
        const response = await axiosInstance.delete(`/reports/${id}`);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
};
