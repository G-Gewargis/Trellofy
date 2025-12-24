const api = {
    async request(endpoint, options = {}) {
        const res = await fetch(endpoint, {
            ...options,
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });

        const data = await res.json();

        if (!res.ok) {
            const errorMessage = data.error || data.message || "Something went wrong";
            const error = new Error(errorMessage);
            error.status = res.status;
            error.data = data;
            throw error;
        }

        return data;
    },

    // Auth endpoints
    register: (body) =>
        api.request('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(body),
        }),

    login: (body) =>
        api.request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(body),
        }),

    logout: () =>
        api.request('/api/auth/logout', {
            method: 'POST',
        }),

    getMe: () => api.request('/api/auth/me'),

    // Boards endpoints
    getBoards: () => api.request('/api/boards'),

    createBoard: (body) =>
        api.request('/api/boards', {
            method: 'POST',
            body: JSON.stringify(body),
        }),

    getBoard: (id) => api.request(`/api/boards/${id}`),

    updateBoard: (id, body) =>
        api.request(`/api/boards/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(body),
        }),

    deleteBoard: (id) =>
        api.request(`/api/boards/${id}`, {
            method: 'DELETE',
        }),

    // Lists endpoints
    getLists: (boardId) => api.request(`/api/boards/${boardId}/lists`),

    createList: (boardId, body) =>
        api.request(`/api/boards/${boardId}/lists`, {
            method: 'POST',
            body: JSON.stringify(body),
        }),

    updateList: (boardId, id, body) =>
        api.request(`/api/boards/${boardId}/lists/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(body),
        }),

    reorderList: (boardId, id, position) =>
        api.request(`/api/boards/${boardId}/lists/${id}/reorder`, {
            method: 'PATCH',
            body: JSON.stringify({ position }),
        }),

    deleteList: (boardId, id) =>
        api.request(`/api/boards/${boardId}/lists/${id}`, {
            method: 'DELETE',
        }),

    // Cards endpoints
    getCards: (boardId) => api.request(`/api/boards/${boardId}/cards`),

    createCard: (boardId, body) =>
        api.request(`/api/boards/${boardId}/cards`, {
            method: 'POST',
            body: JSON.stringify(body),
        }),

    updateCard: (boardId, id, body) =>
        api.request(`/api/boards/${boardId}/cards/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(body),
        }),

    moveCard: (boardId, id, listId, position) =>
        api.request(`/api/boards/${boardId}/cards/${id}/move`, {
            method: 'PATCH',
            body: JSON.stringify({ listId, position }),
        }),

    deleteCard: (boardId, id) =>
        api.request(`/api/boards/${boardId}/cards/${id}`, {
            method: 'DELETE',
        }),
};

export default api;
