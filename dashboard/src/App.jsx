import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { checkAuth, expireSession, logout } from "./redux/actions/auth.actions";
import { AUTH_API } from "./redux/utils/api";
import SignIn from "./pages/SignIn";
import Home from "./pages/Home";
import AdminProfile from "./pages/AdminProfile";
import Eleves from "./pages/Eleves";
import Parents from "./pages/Parents";
import Classe from "./pages/Classe";
import Emplois from "./pages/Emplois";
import Matieres from "./pages/Matieres";
import Absences from "./pages/Absences";
import DetailAbsencesEleve from "./pages/DetailAbsencesEleve";
import Resultats from "./pages/Resultats";
import DetailResultatsEleve from "./pages/DetailResultatsEleve";
import Annonces from "./pages/Annonces";
import Messages from "./pages/Messages";
import RendezVous from "./pages/RendezVous";
import Code from "./pages/Code";
import NotFound from "./pages/NotFound";
import AppLayout from "./components/layout/AppLayout";

function SessionGate({ children }) {
  const dispatch = useDispatch();
  const [attempt, setAttempt] = useState(0);
  const [session, setSession] = useState(null);
  const [disconnecting, setDisconnecting] = useState(false);

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const url = error.config?.url;
        const authRequest = ["/login", "/logout", "/verify"].some((path) => url === `${AUTH_API}${path}`);
        const token = localStorage.getItem("token");
        const requestToken = error.config?.headers?.Authorization;
        if (error.response?.status === 401 && !authRequest && token && requestToken === `Bearer ${token}`) {
          dispatch(expireSession());
        }
        return Promise.reject(error);
      },
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, [dispatch]);

  useEffect(() => {
    const controller = new AbortController();
    dispatch(checkAuth(controller.signal))
      .then((result) => {
        if (!controller.signal.aborted) setSession(result);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error("Vérification de la session :", error.message);
          setSession({ status: "error", message: "Impossible de vérifier la session. Veuillez réessayer." });
        }
      });
    return () => controller.abort();
  }, [dispatch, attempt]);

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      await dispatch(logout());
    } catch (error) {
      console.error(error.message);
      if (!error.localSessionCleared) {
        setSession({ status: "error", message: "Impossible de fermer la session locale. Veuillez réessayer." });
        setDisconnecting(false);
        return;
      }
    }
    setSession({ status: "ready" });
    setDisconnecting(false);
  };

  if (!session) {
    return <p className="state-neutral m-8 p-6 text-center" role="status">Vérification de votre session...</p>;
  }

  if (session.status === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8faf6] p-6">
        <div className="surface-card w-full max-w-md p-8">
          <h1 className="text-xl font-bold text-[#233d39]">Session indisponible</h1>
          <p className="state-error mt-4 p-4" role="alert">{session.message}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="button-primary px-5 py-3" onClick={() => { setSession(null); setAttempt((value) => value + 1); }} disabled={disconnecting}>
              Réessayer
            </button>
            <button className="rounded-2xl border border-[#cdded4] px-5 py-3 text-[#233d39]" onClick={handleDisconnect} disabled={disconnecting}>
              {disconnecting ? "Déconnexion..." : "Se déconnecter"}
            </button>
          </div>
        </div>
      </main>
    );
  }
  return children;
}

function ProtectedRoutes() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  return isAuthenticated && user?.role === "admin" ? <Outlet /> : <Navigate to="/login" replace />;
}

function LoginRoute() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  return isAuthenticated && user?.role === "admin" ? <Navigate to="/" replace /> : <SignIn />;
}

function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <SessionGate>
        <Routes>
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/code" element={<Code />} />
          <Route element={<ProtectedRoutes />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/profile" element={<AdminProfile />} />
              <Route path="/eleves" element={<Eleves />} />
              <Route path="/classes" element={<Classe />} />
              <Route path="/parents" element={<Parents />} />
              <Route path="/emplois" element={<Emplois />} />
              <Route path="/matieres" element={<Matieres />} />
              <Route path="/absences" element={<Absences />} />
              <Route path="/absences/eleve/:idEleve/:idClasse" element={<DetailAbsencesEleve />} />
              <Route path="/resultats" element={<Resultats />} />
              <Route path="/resultats/eleve/:idEleve/:idClasse" element={<DetailResultatsEleve />} />
              <Route path="/annonces" element={<Annonces />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/rendez-vous" element={<RendezVous />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </SessionGate>
    </Router>
  );
}

export default App;