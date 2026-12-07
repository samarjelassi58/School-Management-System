import {
  CREATE_RESULTAT_REQUEST,
  CREATE_RESULTAT_SUCCESS,
  CREATE_RESULTAT_FAIL,
  UPDATE_RESULTAT_REQUEST,
  UPDATE_RESULTAT_SUCCESS,
  UPDATE_RESULTAT_FAIL,
  DELETE_RESULTAT_REQUEST,
  DELETE_RESULTAT_SUCCESS,
  DELETE_RESULTAT_FAIL,
  GET_RESULTATS_REQUEST,
  GET_RESULTATS_SUCCESS,
  GET_RESULTATS_FAIL,
} from "../constants/resultat.constants";

const initialState = {
  results: [],
  loading: false,
  creating: false,
  updating: false,
  deleting: false,
  error: null,
};

const resultatReducer = (state = initialState, action) => {
  switch (action.type) {
    case GET_RESULTATS_REQUEST:
      return { ...state, loading: true, error: null };
    case GET_RESULTATS_SUCCESS:
      return { ...state, loading: false, results: action.payload };
    case GET_RESULTATS_FAIL:
      return { ...state, loading: false, error: action.payload };

    case CREATE_RESULTAT_REQUEST:
      return { ...state, creating: true, error: null };
    case CREATE_RESULTAT_SUCCESS:
      return {
        ...state,
        creating: false,
        results: [...state.results, action.payload],
      };
    case CREATE_RESULTAT_FAIL:
      return { ...state, creating: false, error: action.payload };

    case UPDATE_RESULTAT_REQUEST:
      return { ...state, updating: true, error: null };
    case UPDATE_RESULTAT_SUCCESS:
      return {
        ...state,
        updating: false,
        results: state.results.map((r) =>
          r._id === action.payload._id ? action.payload : r
        ),
      };
    case UPDATE_RESULTAT_FAIL:
      return { ...state, updating: false, error: action.payload };

    case DELETE_RESULTAT_REQUEST:
      return { ...state, deleting: true, error: null };
    case DELETE_RESULTAT_SUCCESS:
      return {
        ...state,
        deleting: false,
        results: state.results.filter((r) => r._id !== action.payload),
      };
    case DELETE_RESULTAT_FAIL:
      return { ...state, deleting: false, error: action.payload };

    default:
      return state;
  }
};

export default resultatReducer;