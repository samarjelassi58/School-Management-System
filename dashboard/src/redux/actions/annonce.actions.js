import axios from "axios";
import { ANNONCE_API } from "../utils/api";

export const ANNONCES_REQUEST = "ANNONCES_REQUEST";
export const ANNONCES_SUCCESS = "ANNONCES_SUCCESS";
export const ANNONCES_FAIL = "ANNONCES_FAIL";

export const CREATE_ANNONCE_REQUEST = "CREATE_ANNONCE_REQUEST";
export const CREATE_ANNONCE_SUCCESS = "CREATE_ANNONCE_SUCCESS";
export const CREATE_ANNONCE_FAIL = "CREATE_ANNONCE_FAIL";

export const DELETE_ANNONCE_REQUEST = "DELETE_ANNONCE_REQUEST";
export const DELETE_ANNONCE_SUCCESS = "DELETE_ANNONCE_SUCCESS";
export const DELETE_ANNONCE_FAIL = "DELETE_ANNONCE_FAIL";

export const CLEAR_ANNONCE_ERROR = "CLEAR_ANNONCE_ERROR";

export const getAnnoncesAPI = (params = {}) => async (dispatch) => {
  dispatch({ type: ANNONCES_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append("page", params.page);
    if (params.limit) queryParams.append("limit", params.limit);

    const { data } = await axios.get(`${ANNONCE_API}/?${queryParams.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: ANNONCES_SUCCESS, payload: data });
    return data;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la récupération des annonces";
    dispatch({ type: ANNONCES_FAIL, payload: message });
    throw error;
  }
};

export const createAnnonceAPI = (annonceData) => async (dispatch) => {
  dispatch({ type: CREATE_ANNONCE_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.post(`${ANNONCE_API}/`, annonceData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: CREATE_ANNONCE_SUCCESS, payload: data.annonce });
    return data.annonce;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la création de l'annonce";
    dispatch({ type: CREATE_ANNONCE_FAIL, payload: message });
    throw error;
  }
};

export const deleteAnnonceAPI = (id) => async (dispatch) => {
  dispatch({ type: DELETE_ANNONCE_REQUEST });

  try {
    const token = localStorage.getItem("token");
    await axios.delete(`${ANNONCE_API}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: DELETE_ANNONCE_SUCCESS, payload: id });
    return id;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la suppression de l'annonce";
    dispatch({ type: DELETE_ANNONCE_FAIL, payload: message });
    throw error;
  }
};

export const clearAnnonceError = () => ({ type: CLEAR_ANNONCE_ERROR });