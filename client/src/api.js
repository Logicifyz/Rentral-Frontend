import axios from 'axios';

const api = axios.create({
    baseURL: typeof process !== 'undefined' ? process.env.REACT_APP_API_URL : 'http://localhost:3001/',
    headers: {
        'Content-Type': 'application/json'
    }
});

export default api;
