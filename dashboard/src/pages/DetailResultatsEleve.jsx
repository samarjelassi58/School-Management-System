import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import Header from "../components/header/Header";
import { getMatieresParClasseAPI } from "../redux/actions/classe.actions";
import { createResult, deleteResult, getStudentResults, updateResult } from "../redux/actions/resultat.actions";

const emptyForm = { subjectId: "", note1: "", note2: "" };

export default function DetailResultatsEleve() {
  const { idEleve, idClasse } = useParams();
  const dispatch = useDispatch();
  const token = localStorage.getItem("token");
  const [results, setResults] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const data = await getStudentResults(idEleve, token);
    setResults(data);
  }, [idEleve, token]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setResults(null);
    Promise.all([getStudentResults(idEleve, token), dispatch(getMatieresParClasseAPI(idClasse, token))])
      .then(([data, matieres]) => {
        if (active) {
          setResults(data);
          setSubjects(matieres);
          setError("");
        }
      })
      .catch((err) => { if (active) setError(err.response?.data?.message || err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [dispatch, idEleve, idClasse, token]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const notes = { note1: Number(form.note1), note2: Number(form.note2) };
      if (editing) await updateResult(editing, notes, token);
      else await createResult({ studentId: idEleve, subjectId: form.subjectId, ...notes }, token);
      setForm(emptyForm);
      setEditing(null);
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer ce résultat ?")) return;
    setSaving(true);
    setError("");
    try {
      await deleteResult(id, token);
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8faf6]">
      <Header />
      <main className="mx-auto max-w-4xl p-4">
        <Link to="/resultats" className="text-[#216b58] underline">Retour aux résultats</Link>
        <section className="surface-card mt-4 p-6">
          <h1 className="mb-4 text-2xl font-bold">Résultats {results && `de ${results.student.prenom} ${results.student.nom}`}</h1>
          {error && <p className="state-error mb-4 p-3" role="alert">{error}</p>}
          {loading && <p className="state-neutral p-3" role="status">Chargement des résultats...</p>}
          {!loading && results && (
            <>
              <p className="mb-4">Moyenne générale : <strong>{results.moyenneGenerale} / 20</strong></p>
              {results.results.length === 0 ? <p className="state-neutral p-4">Aucun résultat enregistré.</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead><tr><th>Matière</th><th>Note 1</th><th>Note 2</th><th>Moyenne</th><th>Actions</th></tr></thead>
                    <tbody>{results.results.map((result) => (
                      <tr key={result._id} className="border-t border-[#e4eee7]">
                        <td className="py-3">{result.idmatiere?.nom || "Matière indisponible"}</td><td>{result.note1}</td><td>{result.note2}</td><td>{result.moyenne}</td>
                        <td className="space-x-3">
                          <button type="button" className="text-[#216b58] underline" disabled={saving} onClick={() => { setEditing(result._id); setForm({ subjectId: result.idmatiere?._id || "", note1: String(result.note1), note2: String(result.note2) }); }}>Modifier</button>
                          <button type="button" className="text-[#8d3026] underline" disabled={saving} onClick={() => remove(result._id)}>Supprimer</button>
                        </td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
              <form onSubmit={submit} className="mt-6 space-y-3">
                <h2 className="text-lg font-semibold">{editing ? "Modifier le résultat" : "Ajouter un résultat"}</h2>
                <label htmlFor="resultat-matiere" className="block">Matière</label>
                <select id="resultat-matiere" className="field-control p-3" required disabled={Boolean(editing)} value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}>
                  <option value="">Sélectionner une matière</option>
                  {subjects.map((subject) => <option key={subject._id} value={subject._id}>{subject.nom}</option>)}
                </select>
                {["note1", "note2"].map((key, index) => (
                  <div key={key}>
                    <label htmlFor={key} className="block">Note {index + 1} / 20</label>
                    <input id={key} className="field-control p-3" type="number" min="0" max="20" step="any" required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                  </div>
                ))}
                <div className="flex gap-3">
                  <button type="submit" className="button-primary px-4 py-3" disabled={saving}>{saving ? "En cours..." : "Enregistrer"}</button>
                  {editing && <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); }}>Annuler</button>}
                </div>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
