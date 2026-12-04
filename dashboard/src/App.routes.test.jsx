import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import { createStore } from 'redux';
import rootReducer from './redux/rootReducer';

// Pages (identiques a celles declarees dans src/App.jsx)
import Home from './pages/Home';
import AdminProfile from './pages/AdminProfile';
import Eleves from './pages/Eleves';
import Classe from './pages/Classe';
import Parents from './pages/Parents';
import Emplois from './pages/Emplois';
import Matieres from './pages/Matieres';
import Absences from './pages/Absences';
import DetailAbsencesEleve from './pages/DetailAbsencesEleve';
import Resultats from './pages/Resultats';
import DetailResultatsEleve from './pages/DetailResultatsEleve';
import Annonces from './pages/Annonces';
import Messages from './pages/Messages';
import RendezVous from './pages/RendezVous';
import Code from './pages/Code';
import NotFound from './pages/NotFound';
import SignIn from './pages/SignIn';
import AppLayout from './components/layout/AppLayout';

// Stubs : eviter tout appel reseau et acces stockage pendant le rendu statique
const localStorageStore = {};
beforeEach(() => {
  vi.clearAllMocks();
  localStorageStore.token = 'jeton-test';
  vi.stubGlobal('localStorage', {
    getItem: (k) => (localStorageStore[k] !== undefined ? localStorageStore[k] : null),
    setItem: (k, v) => { localStorageStore[k] = v; },
    removeItem: (k) => { delete localStorageStore[k]; },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

vi.mock('axios', () => ({
  defaults: { headers: { common: {} } },
  interceptors: { response: { use: vi.fn(() => 0), eject: vi.fn() } },
  get: vi.fn(() => Promise.resolve({ data: {} })),
  post: vi.fn(() => Promise.resolve({ data: {} })),
  put: vi.fn(() => Promise.resolve({ data: {} })),
  delete: vi.fn(() => Promise.resolve({})),
  isAxiosError: () => false,
}));

// Store Redux precharge : administrateur authentifie + tableaux vides
// (reproduit l'etat initial des reducers, sans dependre de la persistance)
const preloadedState = {
  auth: {
    user: { role: 'admin', nom: 'Admin', prenom: 'Test' },
    isAuthenticated: true,
    loading: false,
    error: null,
    warning: null,
  },
  student: { loading: false, students: [], student: null, error: null },
  classe: { classes: [], matieresParClasse: [], loading: false, error: null, success: false },
  matiere: { matieres: [], loading: false, error: null },
  emploi: { loading: false, emplois: [], error: null, success: false },
  absence: { absencesParMatiere: [], loading: false, error: null, loadingMatieres: {} },
  parent: { loading: false, parents: [], enfants: [], error: null },
};

const makeStore = () => createStore(rootReducer, preloadedState);

// Liste des routes (miroir de src/App.jsx)
const routes = [
  { label: 'Home', path: '/', element: <Home /> },
  { label: 'AdminProfile', path: '/profile', element: <AdminProfile /> },
  { label: 'Eleves', path: '/eleves', element: <Eleves /> },
  { label: 'Classes', path: '/classes', element: <Classe /> },
  { label: 'Parents', path: '/parents', element: <Parents /> },
  { label: 'Emplois', path: '/emplois', element: <Emplois /> },
  { label: 'Matieres', path: '/matieres', element: <Matieres /> },
  { label: 'Absences', path: '/absences', element: <Absences /> },
  {
    label: 'DetailAbsencesEleve',
    path: '/absences/eleve/e1/c1',
    element: <DetailAbsencesEleve />,
  },
  { label: 'Resultats', path: '/resultats', element: <Resultats /> },
  {
    label: 'DetailResultatsEleve',
    path: '/resultats/eleve/e1/c1',
    element: <DetailResultatsEleve />,
  },
  { label: 'Annonces', path: '/annonces', element: <Annonces /> },
  { label: 'Messages', path: '/messages', element: <Messages /> },
  { label: 'RendezVous', path: '/rendez-vous', element: <RendezVous /> },
  { label: 'Code', path: '/code', element: <Code /> },
  { label: 'Login (SignIn)', path: '/login', element: <SignIn /> },
  {
    label: 'NotFound (404 *)',
    path: '/page-inexistante-xyz',
    element: <NotFound />,
  },
];

const renderRoute = ({ path, element }) => {
  const store = makeStore();
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  let html;
  let threw = null;
  try {
    html = renderToStaticMarkup(
      <Provider store={store}>
        <StaticRouter location={path}>
          <Routes>
            {/* Replique la structure de App.jsx : layout protege avec ErrorBoundary */}
            <Route element={<AppLayout />}>
              <Route path={path} element={element} />
            </Route>
          </Routes>
        </StaticRouter>
      </Provider>
    );
  } catch (err) {
    threw = err;
  } finally {
    consoleErrorSpy.mockRestore();
  }
  return { html, threw, consoleErrorCalls: consoleErrorSpy.mock.calls };
};

describe('routes du dashboard - rendu sans erreur au chargement', () => {
  it.each(routes.map((r) => [r.label, r.path, r.element]))(
    'rend la route %s (%s) sans declencher de TypeError ni d ErreurBoundary',
    (_label, path, element) => {
      const { html, threw, consoleErrorCalls } = renderRoute({ path, element });

      // Aucun plantage au rendu
      expect(threw).toBeNull();
      // Aucun message d'erreur inattendu consigne en console
      expect(consoleErrorCalls).toHaveLength(0);
      // Le HTML est produit et non vide
      expect(html).toBeDefined();
      expect(typeof html).toBe('string');
      expect(html.length).toBeGreaterThan(0);
      // L'interface de secours d'ErrorBoundary n'est pas affichee
      expect(html).not.toContain('Une erreur est survenue');
      expect(html).not.toContain('ErrorBoundary');
    }
  );

  it('couvre toutes les routes declarees dans App.jsx (y compris le 404 *)', () => {
    const paths = routes.map((r) => r.path);
    expect(paths).toContain('/');
    expect(paths).toContain('/login');
    expect(paths).toContain('/code');
    expect(routes.length).toBeGreaterThanOrEqual(16);
  });
});

