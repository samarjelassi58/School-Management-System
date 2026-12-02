import {
  GET_ABSENCES_ELEVE_REQUEST,
  GET_ABSENCES_ELEVE_SUCCESS,
  GET_ABSENCES_ELEVE_FAIL,
  ADD_ABSENCE_REQUEST,
  ADD_ABSENCE_SUCCESS,
  ADD_ABSENCE_FAIL,
} from "../constants/absence.constants";

const initialState = {
  absencesParMatiere: [],
  loading: false,
  error: null,
  loadingMatieres: {},
};

export const absenceReducer = (state = initialState, action) => {
  switch (action.type) {
    case GET_ABSENCES_ELEVE_REQUEST:
      return {
        ...state,
        loading: true,
        absencesParMatiere: state.eleveId === action.meta.eleveId ? state.absencesParMatiere : [],
        eleveId: action.meta.eleveId,
        loadingMatieres: {
          ...(state.eleveId === action.meta.eleveId ? state.loadingMatieres : {}),
          [action.meta.matiereId]: true,
        },
        error: null,
      };

    case GET_ABSENCES_ELEVE_SUCCESS:
      if (state.eleveId !== action.meta.eleveId) return state;
      return {
        ...state,
        loading: Object.entries(state.loadingMatieres).some(([id, pending]) => id !== action.meta.matiereId && pending),
        loadingMatieres: {
          ...state.loadingMatieres,
          [action.payload.matiereId]: false,
        },
        absencesParMatiere: [
          ...state.absencesParMatiere.filter(
            (a) => a.matiereId !== action.payload.matiereId
          ),
          action.payload,
        ],
        error: null,
      };

    case ADD_ABSENCE_SUCCESS:
      return {
        ...state,
        loading: false,
      };

    case GET_ABSENCES_ELEVE_FAIL:
      if (state.eleveId !== action.meta.eleveId) return state;
      return {
        ...state,
        loading: Object.entries(state.loadingMatieres).some(([id, pending]) => id !== action.meta.matiereId && pending),
        error: action.payload,
        loadingMatieres: {
          ...state.loadingMatieres,
          [action.meta.matiereId]: false,
        },
      };
    case ADD_ABSENCE_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    default:
      return state;
  }
};
