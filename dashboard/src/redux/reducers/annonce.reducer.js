import {
  ANNONCES_REQUEST,
  ANNONCES_SUCCESS,
  ANNONCES_FAIL,
  CREATE_ANNONCE_REQUEST,
  CREATE_ANNONCE_SUCCESS,
  CREATE_ANNONCE_FAIL,
  DELETE_ANNONCE_REQUEST,
  DELETE_ANNONCE_SUCCESS,
  DELETE_ANNONCE_FAIL,
  CLEAR_ANNONCE_ERROR,
} from "../actions/annonce.actions";

const initialState = {
  annonces: [],
  loading: false,
  creating: false,
  deleting: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

export const annonceReducer = (state = initialState, action) => {
  switch (action.type) {
    case ANNONCES_REQUEST:
      return { ...state, loading: true, error: null };
    case ANNONCES_SUCCESS:
      return {
        ...state,
        loading: false,
        annonces: action.payload.annonces || [],
        pagination: action.payload.pagination || state.pagination,
      };
    case ANNONCES_FAIL:
      return { ...state, loading: false, error: action.payload };

    case CREATE_ANNONCE_REQUEST:
      return { ...state, creating: true, error: null };
    case CREATE_ANNONCE_SUCCESS:
      return {
        ...state,
        creating: false,
        annonces: [action.payload, ...state.annonces],
        pagination: { ...state.pagination, total: state.pagination.total + 1 },
      };
    case CREATE_ANNONCE_FAIL:
      return { ...state, creating: false, error: action.payload };

    case DELETE_ANNONCE_REQUEST:
      return { ...state, deleting: true, error: null };
    case DELETE_ANNONCE_SUCCESS:
      return {
        ...state,
        deleting: false,
        annonces: state.annonces.filter((a) => a._id !== action.payload),
        pagination: { ...state.pagination, total: state.pagination.total - 1 },
      };
    case DELETE_ANNONCE_FAIL:
      return { ...state, deleting: false, error: action.payload };

    case CLEAR_ANNONCE_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
};

export default annonceReducer;