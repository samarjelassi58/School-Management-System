import { combineReducers } from "redux";
import authReducer from "./reducers/auth.reducer";
import parentReducer from "./reducers/parent.reducer";
import classeReducer from "./reducers/classe.reducer";
import studentReducer from "./reducers/student.reducer";
import emploiReducer from "./reducers/emploi.reducer";
import matiereReducer from "./reducers/matiere.reducer";
import { absenceReducer } from "./reducers/absence.reducer";
import adminReducer from "./reducers/admin.reducer";
import annonceReducer from "./reducers/annonce.reducer";
import { LOGIN_FAIL, LOGOUT_FAIL, LOGOUT_SUCCESS } from "./constants/auth.constants";

const appReducer = combineReducers({
  auth: authReducer,
  parent: parentReducer,
  student: studentReducer,
  classe: classeReducer,
  emploi: emploiReducer,
  matiere: matiereReducer,
  absence: absenceReducer,
  admin: adminReducer,
  annonce: annonceReducer,
});

const rootReducer = (state, action) => {
  if ([LOGIN_FAIL, LOGOUT_FAIL, LOGOUT_SUCCESS].includes(action.type)) {
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
};

export default rootReducer;
