import axios from "axios";
import { RENDEZVOUS_API } from "../utils/api";

export const RENDEZVOUS_REQUEST = "RENDEZVOUS_REQUEST";
export const RENDEZVOUS_SUCCESS = "RENDEZVOUS_SUCCESS";
export const RENDEZVOUS_FAIL = "RENDEZVOUS_FAIL";

export const CREATE_RENDEZVOUS_REQUEST = "CREATE_RENDEZVOUS_REQUEST";
export const CREATE_RENDEZVOUS_SUCCESS = "CREATE_RENDEZVOUS_SUCCESS";
export const CREATE_RENDEZVOUS_FAIL = "CREATE_RENDEZVOUS_FAIL";

export const UPDATE_RENDEZVOUS_REQUEST = "UPDATE_RENDEZVOUS_REQUEST";
export const UPDATE_RENDEZVOUS_SUCCESS = "UPDATE_RENDEZVOUS_SUCCESS";
export const UPDATE_RENDEZVOUS_FAIL = "UPDATE_RENDEZVOUS_FAIL";

export const CLEAR_RENDEZVOUS_ERROR = "CLEAR_RENDEZVOUS_ERROR";

export const getRendezVousAPI = (params = {}) => async (dispatch) => {
  dispatch({ type: RENDEZVOUS_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append("page", params.page);
    if (params.limit) queryParams.append("limit", params.limit);
    if (params.statut) queryParams.append("statut", params.statut);

    const { data } = await axios.get(`${RENDEZVOUS_API}/?${queryParams.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: RENDEZVOUS_SUCCESS, payload: data });
    return data;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la récupération des rendez-vous";
    dispatch({ type: RENDEZVOUS_FAIL, payload: message });
    throw error;
  }
};

export const createRendezVousAPI = (rdvData) => async (dispatch) => {
  dispatch({ type: CREATE_RENDEZVOUS_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.post(`${RENDEZVOUS_API}/`, rdvData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: CREATE_RENDEZVOUS_SUCCESS, payload: data.data });
    return data.data;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la création du rendez-vous";
    dispatch({ type: CREATE_RENDEZVOUS_FAIL, payload: message });
    throw error;
  }
};

export const updateRendezVousAPI = (id, updateData) => async (dispatch) => {
  dispatch({ type: UPDATE_RENDEZVOUS_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.patch(`${RENDEZVOUS_API}/${id}`, updateData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: UPDATE_RENDEZVOUS_SUCCESS, payload: data.data });
    return data.data;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la mise à jour du rendez-vous";
    dispatch({ type: UPDATE_RENDEZVOUS_FAIL, payload: message });
    throw error;
  }
};

export const clearRendezVousError = () => ({ type: CLEAR_RENDEZVOUS_ERROR });