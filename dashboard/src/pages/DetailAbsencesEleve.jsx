import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ajouterAbsence, getAllAbsences, supprimerAbsence } from "../redux/actions/absence.actions";
import { getMatieresParClasseAPI } from "../redux/actions/classe.actions";
import Header from "../components/header/Header";

export default function DetailAbsencesEleve() {
  const { idEleve, idClasse } = useParams();
  const dispatch = useDispatch();
  const token = localStorage.getItem("token");
  const [matieres, setMatieres] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [form, setForm] = useState({ idmatiere: "", duree: "" });
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [subjects, records] = await Promise.all([
      dispatch(getMatieresParClasseAPI(idClasse, token)),
      dispatch(getAllAbsences(token)),
    ]);
    setMatieres(subjects);
    setAbsences(records.filter((item) => item.ideleve?._id === idEleve));
  }, [dispatch, idClasse, idEleve, token]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoaded(false);
    Promise.all([
      dispatch(getMatieresParClasseAPI(idClasse, token)),
      dispatch(getAllAbsences(token)),
    ]).then(([subjects, records]) => {
      if (active) {
        setMatieres(subjects);
        setAbsences(records.filter((item) => item.ideleve?._id === idEleve));
        setLoaded(true);
        setError("");
      }
    }).catch((err) => {
      if (active) setError(err.response?.data?.message || err.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [dispatch, idClasse, idEleve, token]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await dispatch(ajouterAbsence({ ideleve: idEleve, idmatiere: form.idmatiere, duree: Number(form.duree) }, token));
      setForm({ idmatiere: "", duree: "" });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer toutes les heures de cette absence ?")) return;
    setSaving(true);
    setError("");
    try {
      await dispatch(supprimerAbsence(id, token));
      setAbsences((items) => items.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8faf6]">
      <Header />
      <main className="mx-auto max-w-3xl p-4">
        <Link to="/absences" className="text-[#216b58] underline">Retour aux absences</Link>
        <section className="surface-card mt-4 p-6">
          <h1 className="mb-4 text-2xl font-bold">Absences par matière</h1>
          {error && <p className="state-error mb-4 p-3" role="alert">{error}</p>}
          {loading ? <p className="state-neutral p-3" role="status">Chargement des absences...</p> : loaded && (
            <>
              <form onSubmit={submit} className="mb-6 space-y-3">
                <label htmlFor="absence-matiere" className="block">Matière</label>
                <select id="absence-matiere" className="field-control p-3" required value={form.idmatiere} onChange={(e) => setForm({ ...form, idmatiere: e.target.value })}>
                  <option value="">Sélectionner une matière</option>
                  {matieres.map((matiere) => <option key={matiere._id} value={matiere._id}>{matiere.nom}</option>)}
                </select>
                <label htmlFor="absence-duree" className="block">Durée (heures)</label>
                <input id="absence-duree" className="field-control p-3" type="number" min="0.5" step="0.5" required value={form.duree} onChange={(e) => setForm({ ...form, duree: e.target.value })} />
                <button className="button-primary px-4 py-3" disabled={saving} type="submit">{saving ? "En cours..." : "Ajouter une absence"}</button>
              </form>
              <h2 className="mb-3 text-lg font-semibold">Absences enregistrées</h2>
              {absences.length === 0 ? <p className="state-neutral p-4">Aucune absence enregistrée.</p> : (
                <ul className="space-y-2">
                  {absences.map((absence) => (
                    <li key={absence._id} className="state-neutral flex items-center justify-between gap-3 p-4">
                      <span>{absence.idmatiere?.nom || "Matière indisponible"} : {absence.duree} h</span>
                      <button type="button" disabled={saving} onClick={() => remove(absence._id)} className="text-[#8d3026] underline">Supprimer</button>
                    </li>
                  ))}
                </ul>
              )}
              {matieres.length === 0 && <p className="state-neutral mt-4 p-4">Aucune matière associée à cette classe.</p>}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
