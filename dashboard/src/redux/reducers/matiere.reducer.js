import {
  GET_MATIERES_REQUEST,
  GET_MATIERES_SUCCESS,
  GET_MATIERES_FAIL,
  ADD_MATIERE_REQUEST,
  ADD_MATIERE_SUCCESS,
  ADD_MATIERE_FAIL,
  DELETE_MATIERE_REQUEST,
  DELETE_MATIERE_SUCCESS,
  DELETE_MATIERE_FAIL,
  UPDATE_MATIERE_REQUEST,
  UPDATE_MATIERE_SUCCESS,
  UPDATE_MATIERE_FAIL,
} from "../constants/matiere.constants";

const initialState = {
  matieres: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

const matiereReducer = (state = initialState, action) => {
  switch (action.type) {
    case GET_MATIERES_REQUEST:
    case ADD_MATIERE_REQUEST:
    case DELETE_MATIERE_REQUEST:
    case UPDATE_MATIERE_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case GET_MATIERES_SUCCESS:
      return {
        ...state,
        loading: false,
        matieres: action.payload.matieres || action.payload || [],
        pagination: action.payload.pagination || state.pagination,
      };

    case ADD_MATIERE_SUCCESS:
      return {
        ...state,
        loading: false,
        matieres: [...state.matieres, action.payload],
        pagination: { ...state.pagination, total: state.pagination.total + 1 },
      };

    case UPDATE_MATIERE_SUCCESS:
      return {
        ...state,
        loading: false,
        matieres: state.matieres.map((m) =>
          m._id === action.payload._id ? action.payload : m
        ),
      };

    case DELETE_MATIERE_SUCCESS:
      return {
        ...state,
        loading: false,
        matieres: state.matieres.filter((m) => m._id !== action.payload),
        pagination: { ...state.pagination, total: state.pagination.total - 1 },
      };

    case GET_MATIERES_FAIL:
    case ADD_MATIERE_FAIL:
    case DELETE_MATIERE_FAIL:
    case UPDATE_MATIERE_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    default:
      return state;
  }
};

export default matiereReducer;
