import {
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_FAIL,
  LOGOUT_REQUEST,
  LOGOUT_SUCCESS,
  LOGOUT_FAIL,
  LOGOUT_ABORT,
} from "../constants/auth.constants";

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  warning: null,
};

export default function authReducer(state = initialState, action) {
  switch (action.type) {
    case LOGIN_REQUEST:
      return { ...state, loading: true, error: null, warning: null };
    case LOGIN_SUCCESS:
      return { ...initialState, user: action.payload.user, isAuthenticated: true };
    case LOGIN_FAIL:
      return { ...initialState, error: action.payload };
    case LOGOUT_REQUEST:
      return { ...state, loading: true };
    case LOGOUT_ABORT:
      return { ...state, loading: false };
    case LOGOUT_SUCCESS:
      return initialState;
    case LOGOUT_FAIL:
      return { ...initialState, warning: action.payload };
    default:
      return state;
  }
}
