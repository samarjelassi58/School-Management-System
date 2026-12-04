import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getMatieresAPI,
  addMatiereAPI,
  deleteMatiereAPI,
} from '../redux/actions/matiere.actions';
import { getClassesAPI } from '../redux/actions/classe.actions';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import Icon from '../icons/Icon';

function Matieres() {
  const dispatch = useDispatch();

  const [showModal, setShowModal] = useState(false);
  const [nom, setNom] = useState('');
  const [coefficient, setCoefficient] = useState('');
  const [selectedClasses, setSelectedClasses] = useState([]);

  const { matieres = [], loading = false, error = null } = useSelector(
    (state) => state.matiere || {}
  );
  const { classes = [], loading: loadingClasses, error: classesError } = useSelector((state) => state.classe || {});

  useEffect(() => {
    dispatch(getMatieresAPI());
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getClassesAPI(token)).catch((err) => console.error('Chargement des classes :', err.message));
    }
  }, [dispatch]);

  const handleClassChange = (classId) => {
    setSelectedClasses((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
    );
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!nom || !coefficient) return;

    try {
      await dispatch(addMatiereAPI({ nom, coefficient, classes: selectedClasses }));
      setNom('');
      setCoefficient('');
      setSelectedClasses([]);
      await dispatch(getMatieresAPI());
      setShowModal(false);
    } catch (err) {
      console.error('Ajout de la matière :', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await dispatch(deleteMatiereAPI(id));
    } catch (err) {
      console.error('Suppression de la matière :', err);
    }
  };

  const columns = [
    { key: 'nom', header: 'Nom', render: (row) => <span className="font-medium">{row.nom}</span> },
    { key: 'coefficient', header: 'Coefficient', render: (row) => <Badge variant="default">{row.coefficient}</Badge> },
    { key: 'classes', header: 'Classes', render: (row) =>
      row.classes?.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {row.classes.map((classe) => (
            <Badge key={classe._id} variant="default" size="sm">{classe.nom}</Badge>
          ))}
        </div>
      ) : (
        <span className="text-gray-400">Aucune</span>
      )
    },
  ];

  const actions = [
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des matières</h1>
          <p className="mt-1 text-gray-500">Configurez les matières et leurs coefficients</p>
        </div>
        <Button onClick={() => setShowModal(true)} leftIcon="plus">
          Nouvelle matière
        </Button>
      </div>

      <Card>
        <Table
          columns={columns}
          data={matieres}
          keyExtractor={(row) => row._id}
          isLoading={loading}
          emptyMessage="Aucune matière trouvée"
          emptyIcon="book"
          actions={actions}
          striped
          hoverable
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Nouvelle matière"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="primary" leftIcon="check" disabled={loading || loadingClasses}>
              Ajouter
            </Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Nom de la matière" value={nom} onChange={(e) => setNom(e.target.value)} required />
            <Input label="Coefficient" type="number" step="0.01" min="0.01" value={coefficient} onChange={(e) => setCoefficient(e.target.value)} required className="md:col-span-1" />
          </div>

          <div>
            <label className="label-text">Classes concernées</label>
            {loadingClasses && <p className="text-sm text-gray-500 mt-2">Chargement des classes...</p>}
            {classesError && <p className="error-text mt-2" role="alert">{classesError}</p>}
            <div className="mt-2 flex flex-wrap gap-2 max-h-60 overflow-y-auto p-2 border border-gray-200 rounded-lg bg-gray-50">
              {classes.map((classe) => (
                <label key={classe._id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-primary/50 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={selectedClasses.includes(classe._id)}
                    onChange={() => handleClassChange(classe._id)}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <span className="text-sm text-brand">{classe.nom}</span>
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Matieres;