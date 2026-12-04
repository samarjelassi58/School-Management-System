const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const AUTH_API = `${API_BASE_URL}/auth`;
export const STUDENT_API = `${API_BASE_URL}/student`;
export const PARENT_API = `${API_BASE_URL}/parent`;
export const ADMIN_API = `${API_BASE_URL}/admin`;
export const CLASSE_API = `${API_BASE_URL}/classe`;
export const EMPLOI_API = `${API_BASE_URL}/emploi`;
export const MATIERE_API = `${API_BASE_URL}/matiere`;
export const ABSENCE_API = `${API_BASE_URL}/absence`;
export const RESULTAT_API = `${API_BASE_URL}/resultat`;
export const ANNONCE_API = `${API_BASE_URL}/annonce`;
export const MESSAGE_API = `${API_BASE_URL}/message`;
export const RENDEZVOUS_API = `${API_BASE_URL}/rendezvous`;
