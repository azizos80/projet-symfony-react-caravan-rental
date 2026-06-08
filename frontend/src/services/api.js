import { getCaravan, mockCaravans, mockMaintenance, mockReservations, mockUsers } from '../data/mockData';

const API_BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('mouka_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': token } : {}),
  };
};

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Une erreur est survenue' }));
    throw new Error(error.error || 'Erreur serveur');
  }
  return response.json();
};

const requestWithFallback = async (url, options, fallback) => {
  try {
    // Create an abort controller with a 5-second timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return await handleResponse(response);
  } catch (error) {
    if (fallback !== undefined) {
      console.warn(`API indisponible pour ${url}, utilisation des données locales.`, error);
      return typeof fallback === 'function' ? fallback() : fallback;
    }
    throw error;
  }
};

export const authAPI = {
  login: async (email, password) => {
    return requestWithFallback(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    }, () => {
      const user = mockUsers.find((u) => u.email === email);
      if (user) {
        return { token: `mock-token-${user.id}`, user };
      }
      throw new Error('Email ou mot de passe incorrect');
    });
  },
  register: async (data) => {
    return requestWithFallback(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }, () => {
      const existing = mockUsers.find((u) => u.email === data.email);
      if (existing) throw new Error('Cet email est déjà utilisé');
      const newUser = {
        id: Date.now(),
        nom_complet: `${data.firstName || ''} ${data.lastName || ''}`.trim() || data.email,
        email: data.email,
        role: 'ROLE_CLIENT',
      };
      return { token: `mock-token-${newUser.id}`, user: newUser };
    });
  },
};

export const caravanAPI = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.type && filters.type !== 'all') params.set('type', filters.type);
    const suffix = params.toString() ? `?${params.toString()}` : '';

    return requestWithFallback(`${API_BASE}/caravans${suffix}`, { headers: getHeaders() }, () => {
      if (filters.type && filters.type !== 'all') {
        return mockCaravans.filter((caravan) => caravan.type === filters.type);
      }
      return mockCaravans;
    });
  },
  getById: async (id) => {
    return requestWithFallback(`${API_BASE}/caravans/${id}`, { headers: getHeaders() }, () => {
      const caravan = getCaravan(id);
      if (!caravan) throw new Error('Caravane introuvable');
      return caravan;
    });
  },
};

export const reservationAPI = {
  create: async (data) => {
    return requestWithFallback(`${API_BASE}/reservations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }, () => ({
      id: Date.now(),
      ...data,
      status: 'en_attente',
      created_at: new Date().toISOString(),
    }));
  },
  getMyBookings: async () => {
    return requestWithFallback(`${API_BASE}/reservations/me`, { headers: getHeaders() }, mockReservations);
  },
};

export const adminAPI = {
  getStats: async () => {
    return requestWithFallback(`${API_BASE}/admin/stats`, { headers: getHeaders() }, () => ({
      total_caravans: mockCaravans.length,
      active_bookings: mockReservations.filter((reservation) => ['en_attente', 'confirmee'].includes(reservation.status)).length,
      total_users: 5,
      site_gains: mockReservations.reduce((sum, reservation) => sum + reservation.prix_total * 0.15, 0),
    }));
  },
  getCaravans: async () => {
    return requestWithFallback(`${API_BASE}/admin/caravans`, { headers: getHeaders() }, mockCaravans);
  },
  getReservations: async () => {
    return requestWithFallback(`${API_BASE}/admin/reservations`, { headers: getHeaders() }, () => mockReservations.map((reservation) => {
      const caravan = getCaravan(reservation.caravane_id);
      return {
        ...reservation,
        client_name: 'Ahmed Ben Ali',
        caravane_titre: caravan?.titre_annonce,
      };
    }));
  },
  getUsers: async () => {
    return requestWithFallback(`${API_BASE}/admin/users`, { headers: getHeaders() }, mockUsers);
  },
  getMaintenance: async () => {
    return requestWithFallback(`${API_BASE}/admin/maintenance`, { headers: getHeaders() }, mockMaintenance);
  },
  createMaintenance: async (data) => {
    const response = await fetch(`${API_BASE}/admin/maintenance`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
};
