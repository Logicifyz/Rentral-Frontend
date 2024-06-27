import axiosInstance from '../api/axios';

export const createProduct = async (productData) => {
    try {
        const response = await axiosInstance.post('/products', productData);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}

export const getAllProducts = async () => {
    try {
        const response = await axiosInstance.get('/products');
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}

export const getProductById = async (id) => {
    try {
        const response = await axiosInstance.get(`/products/${id}`);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}

export const updateProduct = async (id, productData) => {
    try {
        const response = await axiosInstance.put(`/products/${id}`, productData);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}

export const deleteProduct = async (id) => {
    try {
        const response = await axiosInstance.delete(`/products/${id}`);
        return response.data;
    } catch (error) {
        throw error.response.data;
    }
}