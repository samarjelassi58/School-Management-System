import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { ajouterParentAPI, deleteChildAssociationAPI, updateParentAPI } from "./parent.actions";
import { ajouterEleveAPI, updateStudentAPI } from "./student.actions";
import { addMatiereAPI, deleteMatiereAPI } from "./matiere.actions";
import { addEmploiAPI, deleteEmploiAPI } from "./emploi.actions";
import { getAllAbsences, getAbsencesParMatiereEleveAPI, supprimerAbsence } from "./absence.actions";
import { createResult, deleteResult, getStudentResults, updateResult } from "./resultat.actions";
import { absenceReducer } from "../reducers/absence.reducer";

vi.mock("axios", () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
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

describe("absences et résultats", () => {
  it("transmet les métadonnées au réducteur d'absence", async () => {
    axios.get.mockResolvedValue({ data: { absence: { matiereId: "m1", nomMatiere: "Maths", duree: 2 } } });
    await getAbsencesParMatiereEleveAPI("e1", "m1", "jeton")(dispatch);
    const state = actions.reduce(absenceReducer, undefined);
    expect(state.absencesParMatiere).toEqual([{ matiereId: "m1", nomMatiere: "Maths", ideleve: "e1", duree: 2 }]);
  });

  it("ignore une réponse tardive pour un autre élève", async () => {
    let resolveFirst;
    axios.get.mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve; }));
    axios.get.mockResolvedValueOnce({ data: { absence: { matiereId: "m2", nomMatiere: "Français", duree: 1 } } });
    const first = getAbsencesParMatiereEleveAPI("e1", "m1", "jeton")(dispatch);
    await getAbsencesParMatiereEleveAPI("e2", "m2", "jeton")(dispatch);
    resolveFirst({ data: { absence: { matiereId: "m1", nomMatiere: "Maths", duree: 2 } } });
    await first;
    const state = actions.reduce(absenceReducer, undefined);
    expect(state.eleveId).toBe("e2");
    expect(state.absencesParMatiere.map((item) => item.matiereId)).toEqual(["m2"]);
  });

  it("récupère les identifiants nécessaires à la suppression d'une absence", async () => {
    axios.get.mockResolvedValue({ data: { absences: [{ _id: "a1", ideleve: { _id: "e1" } }] } });
    expect(await getAllAbsences("jeton")(dispatch)).toEqual([{ _id: "a1", ideleve: { _id: "e1" } }]);
    axios.delete.mockResolvedValue({});
    await supprimerAbsence("a1", "jeton")(dispatch);
    expect(axios.delete.mock.calls[0][0]).toContain("/absence/deleteabsence/a1");
  });

  it("propage une suppression d'absence refusée", async () => {
    axios.delete.mockRejectedValue({ message: "Refusé" });
    await expect(supprimerAbsence("a1", "jeton")(dispatch)).rejects.toBeDefined();
    expect(actions.at(-1).payload).toBe("Refusé");
  });

  it("utilise les contrats de lecture, création, modification et suppression des résultats", async () => {
    axios.get.mockResolvedValue({ data: { student: { _id: "e1" }, results: [], moyenneGenerale: 0 } });
    axios.post.mockResolvedValue({ data: { result: { _id: "r1" } } });
    axios.put.mockResolvedValue({ data: { result: { _id: "r1", note1: 12 } } });
    axios.delete.mockResolvedValue({});
    expect((await getStudentResults("e1", "jeton")).results).toEqual([]);
    expect(await createResult({ studentId: "e1", subjectId: "m1", note1: 12, note2: 15 }, "jeton")(dispatch)).toEqual({ _id: "r1" });
    expect(await updateResult("r1", { note1: 12 }, "jeton")(dispatch)).toEqual({ _id: "r1", note1: 12 });
    await deleteResult("r1", "jeton")(dispatch);
    expect(axios.get.mock.calls[0][0]).toContain("/resultat/eleve/e1");
    expect(axios.post.mock.calls[0][0]).toMatch(/\/resultat$/);
    expect(axios.put.mock.calls[0][0]).toMatch(/\/resultat\/r1$/);
    expect(axios.delete.mock.calls[0][0]).toMatch(/\/resultat\/r1$/);
  });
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
