import axios from "axios";
import { ADMIN_API } from "../utils/api";

export const ADMIN_STATS_REQUEST = "ADMIN_STATS_REQUEST";
export const ADMIN_STATS_SUCCESS = "ADMIN_STATS_SUCCESS";
export const ADMIN_STATS_FAIL = "ADMIN_STATS_FAIL";

export const getStatsAPI = () => async (dispatch) => {
  dispatch({ type: ADMIN_STATS_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.get(`${ADMIN_API}/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: ADMIN_STATS_SUCCESS, payload: data.data });
    return data.data;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la récupération des statistiques";
    dispatch({ type: ADMIN_STATS_FAIL, payload: message });
    throw error;
  }
};