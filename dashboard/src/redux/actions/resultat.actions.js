import axios from "axios";
import { RESULTAT_API } from "../utils/api";
import {
  GET_RESULTATS_REQUEST,
  GET_RESULTATS_SUCCESS,
  GET_RESULTATS_FAIL,
  CREATE_RESULTAT_REQUEST,
  CREATE_RESULTAT_SUCCESS,
  CREATE_RESULTAT_FAIL,
  UPDATE_RESULTAT_REQUEST,
  UPDATE_RESULTAT_SUCCESS,
  UPDATE_RESULTAT_FAIL,
  DELETE_RESULTAT_REQUEST,
  DELETE_RESULTAT_SUCCESS,
  DELETE_RESULTAT_FAIL,
} from "../constants/resultat.constants";

const config = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export const getStudentResults = async (studentId, token) => {
  const { data } = await axios.get(`${RESULTAT_API}/eleve/${studentId}`, config(token));
  return data;
};

export const getClassResults = async (classId, token) => {
  const { data } = await axios.get(`${RESULTAT_API}/classe/${classId}`, config(token));
  return data;
};

export const createResult = (result, token) => async (dispatch) => {
  dispatch({ type: CREATE_RESULTAT_REQUEST });
  try {
    const { data } = await axios.post(RESULTAT_API, result, config(token));
    dispatch({ type: CREATE_RESULTAT_SUCCESS, payload: data.result });
    return data.result;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la création";
    dispatch({ type: CREATE_RESULTAT_FAIL, payload: message });
    throw error;
  }
};

export const updateResult = (id, notes, token) => async (dispatch) => {
  dispatch({ type: UPDATE_RESULTAT_REQUEST });
  try {
    const { data } = await axios.put(`${RESULTAT_API}/${id}`, notes, config(token));
    dispatch({ type: UPDATE_RESULTAT_SUCCESS, payload: data.result });
    return data.result;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la mise à jour";
    dispatch({ type: UPDATE_RESULTAT_FAIL, payload: message });
    throw error;
  }
};

export const deleteResult = (id, token) => async (dispatch) => {
  dispatch({ type: DELETE_RESULTAT_REQUEST });
  try {
    await axios.delete(`${RESULTAT_API}/${id}`, config(token));
    dispatch({ type: DELETE_RESULTAT_SUCCESS, payload: id });
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la suppression";
    dispatch({ type: DELETE_RESULTAT_FAIL, payload: message });
    throw error;
  }
};
