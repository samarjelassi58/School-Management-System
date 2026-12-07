import axios from "axios";
import { MESSAGE_API } from "../utils/api";

export const MESSAGES_REQUEST = "MESSAGES_REQUEST";
export const MESSAGES_SUCCESS = "MESSAGES_SUCCESS";
export const MESSAGES_FAIL = "MESSAGES_FAIL";

export const CREATE_MESSAGE_REQUEST = "CREATE_MESSAGE_REQUEST";
export const CREATE_MESSAGE_SUCCESS = "CREATE_MESSAGE_SUCCESS";
export const CREATE_MESSAGE_FAIL = "CREATE_MESSAGE_FAIL";

export const REPLY_MESSAGE_REQUEST = "REPLY_MESSAGE_REQUEST";
export const REPLY_MESSAGE_SUCCESS = "REPLY_MESSAGE_SUCCESS";
export const REPLY_MESSAGE_FAIL = "REPLY_MESSAGE_FAIL";

export const MARK_AS_READ_REQUEST = "MARK_AS_READ_REQUEST";
export const MARK_AS_READ_SUCCESS = "MARK_AS_READ_SUCCESS";
export const MARK_AS_READ_FAIL = "MARK_AS_READ_FAIL";

export const CLEAR_MESSAGE_ERROR = "CLEAR_MESSAGE_ERROR";

export const getMessagesAPI = (params = {}) => async (dispatch) => {
  dispatch({ type: MESSAGES_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append("page", params.page);
    if (params.limit) queryParams.append("limit", params.limit);

    const { data } = await axios.get(`${MESSAGE_API}/?${queryParams.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: MESSAGES_SUCCESS, payload: data });
    return data;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la récupération des messages";
    dispatch({ type: MESSAGES_FAIL, payload: message });
    throw error;
  }
};

export const createAdminMessageAPI = (messageData) => async (dispatch) => {
  dispatch({ type: CREATE_MESSAGE_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.post(`${MESSAGE_API}/admin`, messageData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: CREATE_MESSAGE_SUCCESS, payload: data.message });
    return data.message;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la création du message";
    dispatch({ type: CREATE_MESSAGE_FAIL, payload: message });
    throw error;
  }
};

export const replyMessageAPI = (messageId, contenu) => async (dispatch) => {
  dispatch({ type: REPLY_MESSAGE_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.post(`${MESSAGE_API}/${messageId}/reponse`, { contenu }, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: REPLY_MESSAGE_SUCCESS, payload: data.message });
    return data.message;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors de la réponse";
    dispatch({ type: REPLY_MESSAGE_FAIL, payload: message });
    throw error;
  }
};

export const markAsReadAPI = (messageId) => async (dispatch) => {
  dispatch({ type: MARK_AS_READ_REQUEST });

  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.patch(`${MESSAGE_API}/${messageId}/lu`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    dispatch({ type: MARK_AS_READ_SUCCESS, payload: data.message });
    return data.message;
  } catch (error) {
    const message = error.response?.data?.message || "Erreur lors du marquage comme lu";
    dispatch({ type: MARK_AS_READ_FAIL, payload: message });
    throw error;
  }
};

export const clearMessageError = () => ({ type: CLEAR_MESSAGE_ERROR });