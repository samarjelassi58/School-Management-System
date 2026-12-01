import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { ajouterParentAPI, deleteChildAssociationAPI, updateParentAPI } from "./parent.actions";
import { ajouterEleveAPI, updateStudentAPI } from "./student.actions";
import { addMatiereAPI, deleteMatiereAPI } from "./matiere.actions";
import { addEmploiAPI, deleteEmploiAPI } from "./emploi.actions";

vi.mock("axios", () => ({
  default: { post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

let actions;
const dispatch = (action) => {
  actions.push(action);
};

beforeEach(() => {
  vi.clearAllMocks();
  actions = [];
  vi.stubGlobal("localStorage", { getItem: () => "jeton" });
});

describe("matières et emplois", () => {
  it.each([
    ["ajout de matière", () => addMatiereAPI({ nom: "Maths" }), "post"],
    ["suppression de matière", () => deleteMatiereAPI("m1"), "delete"],
    ["ajout d'emploi", () => addEmploiAPI(new FormData()), "post"],
    ["suppression d'emploi", () => deleteEmploiAPI("e1"), "delete"],
  ])("signale l'échec de %s au formulaire", async (_label, action, method) => {
    axios[method].mockRejectedValue({ message: "Échec", response: { data: { message: "Refusé" } } });
    await expect(action()(dispatch)).rejects.toBeDefined();
    expect(actions.at(-1).payload).toBe("Refusé");
  });

  it("enregistre l'emploi contenu dans la réponse du serveur", async () => {
    axios.post.mockResolvedValue({ data: { success: true, emploi: { _id: "e1" } } });
    await addEmploiAPI(new FormData())(dispatch);
    expect(actions.at(-1).payload).toEqual({ _id: "e1" });
  });
});

describe("gestion des parents et élèves", () => {
  it("crée un parent sans date de naissance et utilise les identifiants attendus", async () => {
    axios.post.mockResolvedValue({ data: { data: { id: "p1", nom: "Nom" } } });
    await ajouterParentAPI({ login: "parent", nom: "Nom", prenom: "Prénom", motDePasse: "secret", enfants: ["e1"] }, "jeton")(dispatch);
    expect(axios.post.mock.calls[0][1]).toEqual({
      login: "parent", nom: "Nom", prenom: "Prénom", motDePasse: "secret", studentIds: ["e1"],
    });
    expect(actions.at(-1).payload._id).toBe("p1");
  });

  it("met à jour le parent à partir de la réponse data", async () => {
    axios.put.mockResolvedValue({ data: { data: { _id: "p1", nom: "Nouveau" } } });
    await updateParentAPI("p1", { nom: "Nouveau" }, "jeton")(dispatch);
    expect(actions.at(-1).payload).toEqual({ _id: "p1", nom: "Nouveau" });
  });

  it.each([
    ["la dissociation", () => deleteChildAssociationAPI("p1", "e1", "jeton"), "delete"],
    ["la création d'élève", () => ajouterEleveAPI({}, "jeton"), "post"],
    ["la modification d'élève", () => updateStudentAPI("e1", {}, "jeton"), "put"],
  ])("propage l'échec de %s", async (_label, action, method) => {
    axios[method].mockRejectedValue({ message: "Échec", response: { data: { message: "Refusé" } } });
    await expect(action()(dispatch)).rejects.toBeDefined();
    expect(actions.at(-1).payload).toBe("Refusé");
  });
});
