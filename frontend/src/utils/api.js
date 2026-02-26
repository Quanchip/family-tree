import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' },
});

export const getMembers = () => api.get('/members').then((res) => res.data);

export const createMember = (data) =>
    api.post('/members', data).then((res) => res.data);

export const updateMember = (id, data) =>
    api.put(`/members/${id}`, data).then((res) => res.data);

export const deleteMember = (id) =>
    api.delete(`/members/${id}`).then((res) => res.data);

export const uploadPhoto = (id, file) => {
    const formData = new FormData();
    formData.append('photo', file);
    return axios.post(`/api/members/${id}/photo`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data);
};

export const removePhoto = (id) =>
    api.delete(`/members/${id}/photo`).then((res) => res.data);

export default api;
