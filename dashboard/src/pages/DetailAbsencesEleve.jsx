import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ajouterAbsence, supprimerAbsence } from '../redux/actions/absence.actions';
import { getMatieresParClasseAPI } from '../redux/actions/classe.actions';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Dropdown';
import { Input } from '../components/ui/FormFields';
import { Modal } from '../components/ui/Modal';
import Icon from '../icons/Icon';

export default function DetailAbsencesEleve() {
  const { idEleve, idClasse } = useParams();
  const dispatch = useDispatch();
  const token = localStorage.getItem('token');

  const [matieres, setMatieres] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [form, setForm] = useState({ idmatiere: '', duree: '' });
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, absenceId: null });

  const load = useCallback(async () => {
    const [subjects, records] = await Promise.all([
      dispatch(getMatieresParClasseAPI(idClasse, token)),
      dispatch(getAllAbsences(token)),
    ]);
    setMatieres(Array.isArray(subjects) ? subjects : []);
    const safeRecords = Array.isArray(records) ? records : [];
    setAbsences(safeRecords.filter((item) => item.ideleve?._id === idEleve));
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
        setMatieres(Array.isArray(subjects) ? subjects : []);
        const safeRecords = Array.isArray(records) ? records : [];
        setAbsences(safeRecords.filter((item) => item.ideleve?._id === idEleve));
        setLoaded(true);
        setError('');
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
    setError('');
    try {
      await dispatch(ajouterAbsence({ ideleve: idEleve, idmatiere: form.idmatiere, duree: Number(form.duree) }, token));
      setForm({ idmatiere: '', duree: '' });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    setDeleteConfirm({ isOpen: true, absenceId: id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.absenceId) {
      setSaving(true);
      try {
        await dispatch(supprimerAbsence(deleteConfirm.absenceId, token));
        setAbsences((items) => items.filter((item) => item._id !== deleteConfirm.absenceId));
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setSaving(false);
      }
    }
    setDeleteConfirm({ isOpen: false, absenceId: null });
  };

  // Normalisation défensive pour le rendu
  const safeMatieres = Array.isArray(matieres) ? matieres : [];

  return (
    <div>
      <Link to="/absences" className="inline-flex items-center gap-1.5 text-primary hover:underline mb-6">
        <Icon name="arrowLeft" size={16} />
        Retour aux absences
      </Link>

      <Card>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-brand">Absences par matière</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-500">Chargement des absences...</p>
          </div>
        ) : loaded && (
          <>
            <Card className="mb-6" padded>
              <form onSubmit={submit} className="space-y-4">
                <h3 className="text-lg font-semibold text-brand">Ajouter une absence</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Select
                    label="Matière"
                    options={[{ value: '', label: 'Sélectionner une matière' }, ...safeMatieres.map(m => ({ value: m._id, label: m.nom }))]}
                    value={form.idmatiere}
                    onChange={(val) => setForm({ ...form, idmatiere: val })}
                    required
                  />
                  <Input
                    label="Durée (heures)"
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={form.duree}
                    onChange={(e) => setForm({ ...form, duree: e.target.value })}
                    required
                  />
                  <Button type="submit" fullWidth size="lg" loading={saving} className="mt-6 md:mt-0">
                    {saving ? 'En cours...' : 'Ajouter une absence'}
                  </Button>
                </div>
              </form>
            </Card>

            <div>
              <h2 className="text-lg font-semibold text-brand mb-4">Absences enregistrées</h2>
              {absences.length === 0 ? (
                <Card className="text-center py-8">
                  <Icon name="alert" size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-brand mb-2">Aucune absence enregistrée</h3>
                  <p className="text-gray-500">Ajoutez la première absence ci-dessus</p>
                </Card>
              ) : (
                <div className="space-y-2">
                  {absences.map((absence) => (
                    <Card key={absence._id} className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon name="book" size={18} className="text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-brand">{absence.idmatiere?.nom || 'Matière indisponible'}</p>
                          <p className="text-sm text-gray-500">{absence.duree} heure(s)</p>
                        </div>
                      </div>
                      <Button variant="danger" size="sm" leftIcon="trash" onClick={() => handleDelete(absence._id)} disabled={saving}>
                        Supprimer
                      </Button>
                    </Card>
                  ))}
                </div>
              )}
              {matieres.length === 0 && (
                <Card className="mt-4 text-center py-8">
                  <Icon name="book" size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-brand mb-2">Aucune matière associée</h3>
                  <p className="text-gray-500">Cette classe n'a pas encore de matières configurées.</p>
                </Card>
              )}
            </div>
          </>
        )}
      </Card>

      <Modal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, absenceId: null })}
        title="Supprimer l'absence"
        message="Êtes-vous sûr de vouloir supprimer cette absence ? Cette action est irréversible."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        onConfirm={confirmDelete}
        loading={saving}
      />
    </div>
  );
}