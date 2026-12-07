import {
  RENDEZVOUS_REQUEST,
  RENDEZVOUS_SUCCESS,
  RENDEZVOUS_FAIL,
  CREATE_RENDEZVOUS_REQUEST,
  CREATE_RENDEZVOUS_SUCCESS,
  CREATE_RENDEZVOUS_FAIL,
  UPDATE_RENDEZVOUS_REQUEST,
  UPDATE_RENDEZVOUS_SUCCESS,
  UPDATE_RENDEZVOUS_FAIL,
  CLEAR_RENDEZVOUS_ERROR,
} from "../actions/rendezVous.actions";

const initialState = {
  rendezVous: [],
  loading: false,
  creating: false,
  updating: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

export const rendezVousReducer = (state = initialState, action) => {
  switch (action.type) {
    case RENDEZVOUS_REQUEST:
      return { ...state, loading: true, error: null };
    case RENDEZVOUS_SUCCESS:
      return {
        ...state,
        loading: false,
        rendezVous: action.payload.data || [],
        pagination: action.payload.pagination || state.pagination,
      };
    case RENDEZVOUS_FAIL:
      return { ...state, loading: false, error: action.payload };

    case CREATE_RENDEZVOUS_REQUEST:
      return { ...state, creating: true, error: null };
    case CREATE_RENDEZVOUS_SUCCESS:
      return {
        ...state,
        creating: false,
        rendezVous: [action.payload, ...state.rendezVous],
        pagination: { ...state.pagination, total: state.pagination.total + 1 },
      };
    case CREATE_RENDEZVOUS_FAIL:
      return { ...state, creating: false, error: action.payload };

    case UPDATE_RENDEZVOUS_REQUEST:
      return { ...state, updating: true, error: null };
    case UPDATE_RENDEZVOUS_SUCCESS:
      return {
        ...state,
        updating: false,
        rendezVous: state.rendezVous.map((rdv) =>
          rdv._id === action.payload._id ? action.payload : rdv
        ),
      };
    case UPDATE_RENDEZVOUS_FAIL:
      return { ...state, updating: false, error: action.payload };

    case CLEAR_RENDEZVOUS_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
};

export default rendezVousReducer;