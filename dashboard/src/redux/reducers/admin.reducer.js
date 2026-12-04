import {
  ADMIN_STATS_REQUEST,
  ADMIN_STATS_SUCCESS,
  ADMIN_STATS_FAIL,
} from "../actions/admin.actions";

const initialState = {
  stats: null,
  loading: false,
  error: null,
};

export const adminReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADMIN_STATS_REQUEST:
      return { ...state, loading: true, error: null };
    case ADMIN_STATS_SUCCESS:
      return { ...state, loading: false, stats: action.payload };
    case ADMIN_STATS_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
};

export default adminReducer;