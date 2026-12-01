import axios from "axios";
import {
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_FAIL,
  LOGOUT_REQUEST,
  LOGOUT_SUCCESS,
  LOGOUT_FAIL,
  LOGOUT_ABORT,
} from "../constants/auth.constants";
import { AUTH_API } from "../utils/api";

const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  delete axios.defaults.headers.Authorization;
};

const connectionError = (error) => {
  if (error.response) {
    return error.response.data?.message || "Une erreur est survenue. Veuillez réessayer.";
  }
  if (axios.isAxiosError(error)) {
    return "Impossible de joindre le serveur. Vérifiez votre connexion.";
  }
  return error.message || "Une erreur est survenue. Veuillez réessayer.";
};

export const expireSession = () => (dispatch) => {
  clearSession();
  dispatch({ type: LOGIN_FAIL, payload: "Votre session a expiré. Veuillez vous reconnecter." });
};

export const loginAction = (credentials) => async (dispatch) => {
  dispatch({ type: LOGIN_REQUEST });

  try {
    const { data } = await axios.post(`${AUTH_API}/login`, credentials);
    const token = data?.token;
    const user = data?.user;
    if (typeof token !== "string" || !token || !user || typeof user.role !== "string") {
      throw new Error("La réponse du serveur est invalide.");
    }
    if (user.role !== "admin") {
      throw new Error("Cet espace est réservé aux administrateurs.");
    }

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    axios.defaults.headers.Authorization = `Bearer ${token}`;
    dispatch({ type: LOGIN_SUCCESS, payload: { token, user } });
  } catch (error) {
    let message = connectionError(error);
    try {
      clearSession();
    } catch {
      message = "Impossible d'accéder à la session locale.";
    }
    dispatch({ type: LOGIN_FAIL, payload: message });
  }
};

export const logout = () => async (dispatch) => {
  dispatch({ type: LOGOUT_REQUEST });
  let token;
  try {
    token = localStorage.getItem("token");
  } catch {
    dispatch({ type: LOGOUT_ABORT });
    throw new Error("Impossible d'accéder à la session locale.");
  }
  let failure;

  try {
    if (token) {
      await axios.post(`${AUTH_API}/logout`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  } catch (error) {
    if (error.response?.status !== 401) {
      failure = "Déconnexion locale effectuée, mais le serveur n'a pas pu révoquer le jeton.";
    }
  }

  try {
    clearSession();
  } catch {
    dispatch({ type: LOGOUT_ABORT });
    throw new Error("Impossible d'effacer la session locale.");
  }
  if (failure) {
    dispatch({ type: LOGOUT_FAIL, payload: failure });
    const error = new Error(failure);
    error.localSessionCleared = true;
    throw error;
  }
  dispatch({ type: LOGOUT_SUCCESS });
};

export const checkAuth = (signal) => async (dispatch) => {
  const token = localStorage.getItem("token");
  if (!token) {
    clearSession();
    dispatch({ type: LOGOUT_SUCCESS });
    return { status: "ready" };
  }

  try {
    const { data } = await axios.get(`${AUTH_API}/verify`, {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    });
    if (signal?.aborted) return;
    if (!data?.user || typeof data.user.role !== "string") {
      throw new Error("La réponse de vérification est invalide.");
    }
    if (data.user.role !== "admin") {
      clearSession();
      dispatch({ type: LOGIN_FAIL, payload: "Cet espace est réservé aux administrateurs." });
      return { status: "ready" };
    }

    localStorage.setItem("user", JSON.stringify(data.user));
    axios.defaults.headers.Authorization = `Bearer ${token}`;
    dispatch({ type: LOGIN_SUCCESS, payload: { token, user: data.user } });
    return { status: "ready" };
  } catch (error) {
    if (signal?.aborted) return;
    if (error.response?.status === 401 || error.response?.status === 403) {
      dispatch(expireSession());
      return { status: "ready" };
    }
    return { status: "error", message: connectionError(error) };
  }
};
