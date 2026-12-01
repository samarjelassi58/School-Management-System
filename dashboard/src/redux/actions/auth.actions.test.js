import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { checkAuth, loginAction, logout } from "./auth.actions";
import authReducer from "../reducers/auth.reducer";
import rootReducer from "../rootReducer";

vi.mock("axios", () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    isAxiosError: (error) => Boolean(error.isAxiosError),
    defaults: { headers: {} },
  },
}));

let storage;
let actions;
let state;

const dispatch = (action) => {
  if (typeof action === "function") return action(dispatch);
  actions.push(action);
  state = authReducer(state, action);
};

beforeEach(() => {
  vi.clearAllMocks();
  storage = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  });
  axios.defaults.headers = {};
  actions = [];
  state = authReducer(undefined, {});
});

describe("connexion", () => {
  it("affiche le chargement puis conserve la session administrateur", async () => {
    axios.post.mockResolvedValue({ data: { token: "jeton", user: { role: "admin" } } });

    await loginAction({ login: "admin", motDePasse: "test" })(dispatch);

    expect(actions.map((action) => action.type)).toEqual(["LOGIN_REQUEST", "LOGIN_SUCCESS"]);
    expect(state.isAuthenticated).toBe(true);
    expect(storage.get("token")).toBe("jeton");
    expect(axios.defaults.headers.Authorization).toBe("Bearer jeton");
  });

  it("affiche une erreur de connexion et arrête le chargement", async () => {
    axios.post.mockRejectedValue({ response: { data: { message: "Identifiants invalides." } } });

    await loginAction({ login: "admin", motDePasse: "incorrect" })(dispatch);

    expect(state).toMatchObject({ isAuthenticated: false, loading: false, error: "Identifiants invalides." });
    expect(storage.has("token")).toBe(false);
  });

  it("refuse un compte non administrateur sans conserver son jeton", async () => {
    axios.post.mockResolvedValue({ data: { token: "jeton", user: { role: "parent" } } });

    await loginAction({ login: "parent", motDePasse: "test" })(dispatch);

    expect(state).toMatchObject({ isAuthenticated: false, error: "Cet espace est réservé aux administrateurs." });
    expect(storage.has("token")).toBe(false);
  });

  it("signale un stockage inaccessible sans rester en chargement", async () => {
    axios.post.mockResolvedValue({ data: { token: "jeton", user: { role: "admin" } } });
    vi.stubGlobal("localStorage", {
      setItem: () => { throw new Error("stockage indisponible"); },
      removeItem: () => { throw new Error("stockage indisponible"); },
    });

    await loginAction({ login: "admin", motDePasse: "test" })(dispatch);

    expect(state).toMatchObject({ isAuthenticated: false, loading: false, error: "Impossible d'accéder à la session locale." });
  });
});

describe("restauration de session", () => {
  it("ferme une session persistée si le jeton est absent", async () => {
    state = { user: { role: "admin" }, isAuthenticated: true, loading: false };
    storage.set("user", "{}");
    axios.defaults.headers.Authorization = "Bearer ancien";

    expect(await checkAuth()(dispatch)).toEqual({ status: "ready" });
    expect(state.isAuthenticated).toBe(false);
    expect(storage.has("user")).toBe(false);
    expect(axios.defaults.headers.Authorization).toBeUndefined();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it("vérifie le jeton et utilise le rôle renvoyé par le serveur", async () => {
    storage.set("token", "jeton");
    storage.set("user", JSON.stringify({ role: "parent" }));
    axios.get.mockResolvedValue({ data: { user: { role: "admin", nom: "Admin" } } });

    const result = await checkAuth()(dispatch);

    expect(result.status).toBe("ready");
    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining("/auth/verify"),
      expect.objectContaining({ headers: { Authorization: "Bearer jeton" } }),
    );
    expect(state.user).toEqual({ role: "admin", nom: "Admin" });
    expect(axios.defaults.headers.Authorization).toBe("Bearer jeton");
  });

  it("efface une session expirée et demande une reconnexion", async () => {
    storage.set("token", "expire");
    axios.get.mockRejectedValue({ response: { status: 401 } });

    expect(await checkAuth()(dispatch)).toEqual({ status: "ready" });
    expect(storage.has("token")).toBe(false);
    expect(state).toMatchObject({ isAuthenticated: false, error: expect.stringContaining("expiré") });
  });

  it("refuse une session restaurée qui n'est pas administrateur", async () => {
    storage.set("token", "jeton");
    axios.get.mockResolvedValue({ data: { user: { role: "parent" } } });

    expect(await checkAuth()(dispatch)).toEqual({ status: "ready" });
    expect(storage.has("token")).toBe(false);
    expect(state).toMatchObject({ isAuthenticated: false, error: "Cet espace est réservé aux administrateurs." });
  });

  it("ne donne pas accès si le serveur est indisponible et conserve le jeton pour réessayer", async () => {
    storage.set("token", "jeton");
    axios.get.mockRejectedValue({ isAxiosError: true });

    const result = await checkAuth()(dispatch);

    expect(result).toMatchObject({ status: "error", message: expect.stringContaining("joindre le serveur") });
    expect(storage.get("token")).toBe("jeton");
    expect(state.isAuthenticated).toBe(false);
  });

  it("ignore une vérification annulée", async () => {
    storage.set("token", "jeton");
    const controller = new AbortController();
    axios.get.mockImplementation(() => {
      controller.abort();
      return Promise.reject({ response: { status: 401 } });
    });

    await checkAuth(controller.signal)(dispatch);

    expect(storage.get("token")).toBe("jeton");
    expect(actions).toHaveLength(0);
  });
});

describe("déconnexion", () => {
  it("efface aussi les données chargées lors de la fermeture ou de l'expiration", () => {
    const previous = rootReducer(undefined, {
      type: "GET_STUDENTS_SUCCESS",
      payload: [{ nom: "Élève" }],
    });
    expect(previous.student.students).toHaveLength(1);

    for (const type of ["LOGOUT_SUCCESS", "LOGOUT_FAIL", "LOGIN_FAIL"]) {
      const next = rootReducer(previous, { type, payload: "Session terminée" });
      expect(next.student.students).toEqual([]);
      expect(next.auth.isAuthenticated).toBe(false);
    }
  });

  it("révoque le jeton puis ferme la session locale", async () => {
    storage.set("token", "jeton");
    storage.set("user", "{}");
    axios.defaults.headers.Authorization = "Bearer jeton";
    axios.post.mockResolvedValue({});

    await logout()(dispatch);

    expect(axios.post).toHaveBeenCalledWith(
      expect.stringContaining("/auth/logout"),
      {},
      { headers: { Authorization: "Bearer jeton" } },
    );
    expect(storage.size).toBe(0);
    expect(axios.defaults.headers.Authorization).toBeUndefined();
    expect(state).toMatchObject({ isAuthenticated: false, warning: null });
  });

  it("ferme la session locale et signale l'échec de révocation", async () => {
    storage.set("token", "jeton");
    axios.post.mockRejectedValue({ isAxiosError: true });

    await expect(logout()(dispatch)).rejects.toThrow("révoquer le jeton");
    expect(storage.has("token")).toBe(false);
    expect(state).toMatchObject({ isAuthenticated: false, warning: expect.stringContaining("révoquer le jeton") });
  });

  it("signale un stockage inaccessible sans prétendre avoir fermé la session", async () => {
    state = { user: { role: "admin" }, isAuthenticated: true, loading: false };
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("stockage indisponible"); } });

    await expect(logout()(dispatch)).rejects.toThrow("session locale");
    expect(state).toMatchObject({ isAuthenticated: true, loading: false });
  });
});
