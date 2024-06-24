import axiosInstance from '../api/axios';

export const createReview = async (reviewData) => {
    try {
        const response = await axiosInstance.post('/reviews', reviewData);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}

export const getAllReviews = async () => {
    try {
        const response = await axiosInstance.get('/reviews');
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}

export const getReviewById = async (id) => {
    try {
        const response = await axiosInstance.get(`/reviews/${id}`);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}

export const updateReview = async (id, reviewData) => {
    try {
        const response = await axiosInstance.put(`/reviews/${id}`, reviewData);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}

export const deleteReview = async (id) => {
    try {
        const response = await axiosInstance.delete(`/reviews/${id}`);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}