import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getMatieresAPI,
  addMatiereAPI,
  updateMatiereAPI,
  deleteMatiereAPI,
} from '../redux/actions/matiere.actions';
import { getClassesAPI } from '../redux/actions/classe.actions';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Select } from '../components/ui/Dropdown';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import Icon from '../icons/Icon';

function Matieres() {
  const dispatch = useDispatch();
  const { matieres, loading, error, pagination = { page: 1, totalPages: 1, limit: 20, total: 0 } } = useSelector((state) => state.matiere || {});
  const { classes = [], loading: classesLoading } = useSelector((state) => state.classe || {});

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, matiereId: null });
  const [form, setForm] = useState({ nom: '', coefficient: '', classes: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [editingMatiere, setEditingMatiere] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getMatieresAPI({ page: currentPage, limit: entriesPerPage }));
      dispatch(getClassesAPI(token));
    }
  }, [dispatch, currentPage, entriesPerPage]);

  const handleClassChange = (classId) => {
    setForm((prev) => ({
      ...prev,
      classes: prev.classes.includes(classId)
        ? prev.classes.filter((id) => id !== classId)
        : [...prev.classes, classId],
    }));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.nom || !form.coefficient || form.classes.length === 0) return;

    try {
      await dispatch(addMatiereAPI({ nom: form.nom, coefficient: Number(form.coefficient), classes: form.classes }));
      setForm({ nom: '', coefficient: '', classes: [] });
      setShowModal(false);
    } catch (err) {
      console.error('Ajout matière:', err);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!editingMatiere) return;
    try {
      await dispatch(updateMatiereAPI(editingMatiere._id, { nom: form.nom, coefficient: Number(form.coefficient) }));
      setShowEditModal(false);
      setEditingMatiere(null);
    } catch (err) {
      console.error('Modification matière:', err);
    }
  };

  const handleDelete = (matiere) => {
    setDeleteConfirm({ isOpen: true, matiereId: matiere._id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.matiereId) {
      try {
        await dispatch(deleteMatiereAPI(deleteConfirm.matiereId));
      } catch (err) {
        console.error('Suppression matière:', err);
      }
    }
    setDeleteConfirm({ isOpen: false, matiereId: null });
  };

  const openEditModal = (matiere) => {
    setEditingMatiere(matiere);
    setForm({ nom: matiere.nom, coefficient: String(matiere.coefficient), classes: [] });
    setShowEditModal(true);
  };

  const filteredMatieres = matieres?.filter((m) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const nom = (m.nom || '').toLowerCase();
      if (!nom.includes(query)) return false;
    }
    return true;
  }) || [];

  const columns = [
    { key: 'nom', header: 'Nom', render: (row) => <span className="font-medium">{row.nom}</span> },
    { key: 'coefficient', header: 'Coefficient', render: (row) => <Badge variant="default">{row.coefficient}</Badge> },
    { key: 'chargeHoraire', header: 'Charge horaire', render: (row) => row.chargeHoraire ? `${row.chargeHoraire}h` : <span className="text-gray-400">Non définie</span> },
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
    { label: 'Modifier', onClick: openEditModal, variant: 'ghost', icon: 'edit' },
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des matières</h1>
          <p className="mt-1 text-gray-500">Configurez les matières, coefficients et classes associées</p>
        </div>
        <Button onClick={() => { setForm({ nom: '', coefficient: '', classes: [] }); setShowModal(true); }} leftIcon="plus" disabled={loading}>
          Nouvelle matière
        </Button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center justify-between">
          <span>{error}</span>
        </div>
      )}

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Rechercher par nom..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            leftIcon="search"
            className="flex-1"
          />
          <Select
            options={[
              { value: '10', label: '10 par page' },
              { value: '25', label: '25 par page' },
              { value: '50', label: '50 par page' },
              { value: '100', label: '100 par page' },
            ]}
            value={String(entriesPerPage)}
            onChange={(val) => { setEntriesPerPage(Number(val)); setCurrentPage(1); }}
            className="w-full sm:w-40"
          />
        </div>
      </Card>

      <Card>
        <Table
          columns={columns}
          data={filteredMatieres}
          keyExtractor={(row) => row._id}
          isLoading={loading}
          emptyMessage="Aucune matière trouvée"
          emptyIcon="book"
          actions={actions}
          pagination={{
            currentPage: pagination.page,
            totalPages: pagination.totalPages,
            onPageChange: setCurrentPage,
            pageSize: pagination.limit,
            totalItems: pagination.total,
          }}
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
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={loading}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleAdd} loading={loading}>Ajouter</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Nom de la matière" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
            <Input label="Coefficient" type="number" step="0.01" min="0.01" value={form.coefficient} onChange={(e) => setForm({ ...form, coefficient: e.target.value })} required className="md:col-span-1" />
          </div>

          <div>
            <label className="label-text">Classes concernées (au moins une)</label>
            {classesLoading && <p className="text-sm text-gray-500 mt-2">Chargement des classes...</p>}
            <div className="mt-2 flex flex-wrap gap-2 max-h-60 overflow-y-auto p-2 border border-gray-200 rounded-lg bg-gray-50">
              {classes.map((classe) => (
                <label key={classe._id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-brand/50 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={form.classes.includes(classe._id)}
                    onChange={() => handleClassChange(classe._id)}
                    className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-2 focus:ring-brand/20"
                  />
                  <span className="text-sm text-brand">{classe.nom}</span>
                </label>
              ))}
              {classes.length === 0 && !classesLoading && (
                <p className="text-sm text-gray-500">Aucune classe disponible</p>
              )}
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingMatiere(null); }}
        title="Modifier la matière"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowEditModal(false); setEditingMatiere(null); }}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleEdit} loading={loading}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleEdit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Nom de la matière" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
            <Input label="Coefficient" type="number" step="0.01" min="0.01" value={form.coefficient} onChange={(e) => setForm({ ...form, coefficient: e.target.value })} required className="md:col-span-1" />
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500">Note: La modification des classes associées se fait depuis la page Classes.</p>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, matiereId: null })}
        title="Supprimer la matière"
        message="Êtes-vous sûr de vouloir supprimer cette matière ? Cette action est irréversible et impossible si la matière est utilisée par des absences ou des résultats."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        loading={loading}
      />
    </div>
  );
}

export default Matieres;