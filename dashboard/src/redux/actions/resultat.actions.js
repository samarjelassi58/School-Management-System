import axios from "axios";
import { RESULTAT_API } from "../utils/api";

const config = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export const getStudentResults = async (studentId, token) => {
  const { data } = await axios.get(`${RESULTAT_API}/eleve/${studentId}`, config(token));
  return data;
};

export const createResult = async (result, token) => {
  const { data } = await axios.post(RESULTAT_API, result, config(token));
  return data.result;
};

export const updateResult = async (id, notes, token) => {
  const { data } = await axios.put(`${RESULTAT_API}/${id}`, notes, config(token));
  return data.result;
};

export const deleteResult = async (id, token) => {
  await axios.delete(`${RESULTAT_API}/${id}`, config(token));
};
