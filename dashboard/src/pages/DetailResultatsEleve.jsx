import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMatieresParClasseAPI } from '../redux/actions/classe.actions';
import { createResult, deleteResult, getStudentResults, updateResult } from '../redux/actions/resultat.actions';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Dropdown';
import { Input } from '../components/ui/FormFields';
import { Modal } from '../components/ui/Modal';
import Icon from '../icons/Icon';

const emptyForm = { subjectId: '', note1: '', note2: '' };

export default function DetailResultatsEleve() {
  const { idEleve, idClasse } = useParams();
  const dispatch = useDispatch();
  const token = localStorage.getItem('token');
  const { results: resultatResults, loading: resultatLoading, creating, updating, deleting, error: resultatError } = useSelector((state) => state.resultat || {});

  const [results, setResults] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, resultId: null });

  const refresh = useCallback(async () => {
    const data = await dispatch(getStudentResults(idEleve, token));
    setResults(data);
  }, [dispatch, idEleve, token]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setResults(null);
    Promise.all([dispatch(getStudentResults(idEleve, token)), dispatch(getMatieresParClasseAPI(idClasse, token))])
      .then(([data, matieres]) => {
        if (active) {
          setResults(data);
          setSubjects(matieres);
          setError('');
        }
      })
      .catch((err) => { if (active) setError(err.response?.data?.message || err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [dispatch, idEleve, idClasse, token]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const notes = { note1: Number(form.note1), note2: Number(form.note2) };
      if (editing) {
        await dispatch(updateResult(editing, notes, token));
      } else {
        await dispatch(createResult({ studentId: idEleve, subjectId: form.subjectId, ...notes }, token));
      }
      setForm(emptyForm);
      setEditing(null);
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    setDeleteConfirm({ isOpen: true, resultId: id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.resultId) {
      setSaving(true);
      try {
        await dispatch(deleteResult(deleteConfirm.resultId, token));
        await refresh();
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setSaving(false);
      }
    }
    setDeleteConfirm({ isOpen: false, resultId: null });
  };

  const startEdit = (result) => {
    setEditing(result._id);
    setForm({ subjectId: result.idmatiere?._id || '', note1: String(result.note1), note2: String(result.note2) });
  };

  const cancelEdit = () => {
    setEditing(null);
    setForm(emptyForm);
  };

  // Normalisation défensive : garantir student (objet) et results (tableau) pour éviter les TypeError
  const safeResults = {
    ...results,
    student: results?.data?.student || results?.student || {},
    results: Array.isArray(results?.data?.results) ? results.data.results : Array.isArray(results?.results) ? results.results : [],
    moyenneGenerale: results?.data?.moyenneGenerale || results?.moyenneGenerale || 0,
  };

  return (
    <div>
      <Link to="/resultats" className="inline-flex items-center gap-1.5 text-primary hover:underline mb-6">
        <Icon name="arrowLeft" size={16} />
        Retour aux résultats
      </Link>

      <Card>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-brand">
            Résultats {safeResults && `de ${safeResults.student?.prenom} ${safeResults.student?.nom}`}
          </h1>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-500">Chargement des résultats...</p>
          </div>
        ) : safeResults && (
          <>
            <div className="mb-6 p-4 bg-primary/5 rounded-lg flex items-center justify-between">
              <div className="text-2xl font-bold text-primary">{safeResults.moyenneGenerale} / 20</div>
              <div className="text-gray-500">Moyenne générale</div>
            </div>

            {safeResults.results.length === 0 ? (
              <Card className="text-center py-12">
                <Icon name="clipboard" size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-brand mb-2">Aucun résultat enregistré</h3>
                <p className="text-gray-500">Ajoutez le premier résultat ci-dessous</p>
              </Card>
            ) : (
              <div className="overflow-x-auto mb-6">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Matière</th>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Note 1</th>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Note 2</th>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Moyenne</th>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Coeff.</th>
                      <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {safeResults.results.map((result) => (
                      <tr key={result._id} className="hover:bg-gray-50">
                        <td className="p-3 font-medium text-brand">{result.idmatiere?.nom || 'Matière indisponible'}</td>
                        <td className="p-3 text-center">{result.note1}</td>
                        <td className="p-3 text-center">{result.note2}</td>
                        <td className="p-3 text-center font-semibold text-primary">{result.moyenne}</td>
                        <td className="p-3 text-center">
                          <Badge variant="default">{result.idmatiere?.coefficient || '-'}</Badge>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" leftIcon="edit" onClick={() => startEdit(result)} disabled={saving}>
                              Modifier
                            </Button>
                            <Button variant="danger" size="sm" leftIcon="trash" onClick={() => handleDelete(result._id)} disabled={saving}>
                              Supprimer
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <Card className="mb-6" padded>
              <form onSubmit={submit} className="space-y-4">
                <h3 className="text-lg font-semibold text-brand">{editing ? 'Modifier le résultat' : 'Ajouter un résultat'}</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Select
                    label="Matière"
                    options={[{ value: '', label: 'Sélectionner une matière' }, ...subjects.map(s => ({ value: s._id, label: s.nom }))]}
                    value={form.subjectId}
                    onChange={(val) => setForm({ ...form, subjectId: val })}
                    required
                    disabled={Boolean(editing)}
                  />
                  <Input
                    label="Note 1 / 20"
                    type="number"
                    min="0"
                    max="20"
                    step="0.25"
                    value={form.note1}
                    onChange={(e) => setForm({ ...form, note1: e.target.value })}
                    required
                  />
                  <Input
                    label="Note 2 / 20"
                    type="number"
                    min="0"
                    max="20"
                    step="0.25"
                    value={form.note2}
                    onChange={(e) => setForm({ ...form, note2: e.target.value })}
                    required
                  />
                  <div className="flex items-end gap-2 md:col-span-4">
                    <Button type="submit" fullWidth size="lg" loading={saving}>
                      {saving ? 'En cours...' : 'Enregistrer'}
                    </Button>
                    {editing && (
                      <Button type="button" variant="outline" size="lg" fullWidth onClick={cancelEdit} disabled={saving}>
                        Annuler
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </Card>
          </>
        )}
      </Card>

      <Modal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, resultId: null })}
        title="Supprimer le résultat"
        message="Êtes-vous sûr de vouloir supprimer ce résultat ? Cette action est irréversible."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        onConfirm={confirmDelete}
        loading={saving}
      />
    </div>
  );
}