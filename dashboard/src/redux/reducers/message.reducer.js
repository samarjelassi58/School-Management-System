import {
  MESSAGES_REQUEST,
  MESSAGES_SUCCESS,
  MESSAGES_FAIL,
  CREATE_MESSAGE_REQUEST,
  CREATE_MESSAGE_SUCCESS,
  CREATE_MESSAGE_FAIL,
  REPLY_MESSAGE_REQUEST,
  REPLY_MESSAGE_SUCCESS,
  REPLY_MESSAGE_FAIL,
  MARK_AS_READ_REQUEST,
  MARK_AS_READ_SUCCESS,
  MARK_AS_READ_FAIL,
  CLEAR_MESSAGE_ERROR,
} from "../actions/message.actions";

const initialState = {
  messages: [],
  loading: false,
  creating: false,
  replying: false,
  markingRead: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

export const messageReducer = (state = initialState, action) => {
  switch (action.type) {
    case MESSAGES_REQUEST:
      return { ...state, loading: true, error: null };
    case MESSAGES_SUCCESS:
      return {
        ...state,
        loading: false,
        messages: action.payload.messages || [],
        pagination: action.payload.pagination || state.pagination,
      };
    case MESSAGES_FAIL:
      return { ...state, loading: false, error: action.payload };

    case CREATE_MESSAGE_REQUEST:
      return { ...state, creating: true, error: null };
    case CREATE_MESSAGE_SUCCESS:
      return {
        ...state,
        creating: false,
        messages: [action.payload, ...state.messages],
        pagination: { ...state.pagination, total: state.pagination.total + 1 },
      };
    case CREATE_MESSAGE_FAIL:
      return { ...state, creating: false, error: action.payload };

    case REPLY_MESSAGE_REQUEST:
      return { ...state, replying: true, error: null };
    case REPLY_MESSAGE_SUCCESS:
      return {
        ...state,
        replying: false,
        messages: state.messages.map((msg) =>
          msg._id === action.payload._id ? action.payload : msg
        ),
      };
    case REPLY_MESSAGE_FAIL:
      return { ...state, replying: false, error: action.payload };

    case MARK_AS_READ_REQUEST:
      return { ...state, markingRead: true, error: null };
    case MARK_AS_READ_SUCCESS:
      return {
        ...state,
        markingRead: false,
        messages: state.messages.map((msg) =>
          msg._id === action.payload._id ? action.payload : msg
        ),
      };
    case MARK_AS_READ_FAIL:
      return { ...state, markingRead: false, error: action.payload };

    case CLEAR_MESSAGE_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
};

export default messageReducer;