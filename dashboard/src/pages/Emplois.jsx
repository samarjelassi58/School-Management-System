import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAllEmploisAPI, addEmploiAPI, deleteEmploiAPI } from '../redux/actions/emploi.actions';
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

function Emplois() {
  const dispatch = useDispatch();
  const { emplois, loading, error, pagination = { page: 1, totalPages: 1, limit: 20, total: 0 } } = useSelector((state) => state.emploi || {});
  const { classes = [], loading: classesLoading } = useSelector((state) => state.classe || {});

  const [showModal, setShowModal] = useState(false);
  const [searchClasse, setSearchClasse] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, emploiId: null });
  const [form, setForm] = useState({ idClasse: '', date: '', image: null });
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getAllEmploisAPI({ page: currentPage, limit: entriesPerPage }));
      dispatch(getClassesAPI(token));
    }
  }, [dispatch, currentPage, entriesPerPage]);

  const handleDelete = (id) => {
    setDeleteConfirm({ isOpen: true, emploiId: id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.emploiId) {
      try {
        await dispatch(deleteEmploiAPI(deleteConfirm.emploiId));
      } catch (err) {
        console.error('Erreur suppression:', err);
      }
    }
    setDeleteConfirm({ isOpen: false, emploiId: null });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.idClasse || !form.date || !form.image) return;

    const formData = new FormData();
    formData.append('idClasse', form.idClasse);
    formData.append('date', form.date);
    formData.append('image', form.image);

    try {
      await dispatch(addEmploiAPI(formData));
      setForm({ idClasse: '', date: '', image: null });
      setImagePreview(null);
      setShowModal(false);
    } catch (err) {
      console.error('Ajout emploi:', err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const classeOptions = [
    { value: '', label: 'Sélectionner une classe...' },
    ...classes.map((c) => ({ value: c._id, label: `${c.nom} (${c.nombreEleves || c.enfants?.length || 0} élèves)` })),
  ];

  const filteredEmplois = emplois?.filter((emploi) =>
    emploi?.idClasse?.nom?.toLowerCase().includes(searchClasse.toLowerCase())
  ) || [];

  const columns = [
    { key: 'classe', header: 'Classe', render: (row) => <span className="font-medium">{row.idClasse?.nom || 'Inconnue'}</span> },
    { key: 'date', header: 'Date', render: (row) => row.date ? new Date(row.date).toLocaleDateString('fr-FR') : 'Non disponible' },
    { key: 'image', header: 'Aperçu', render: (row) => (
      <div className="relative h-16 w-24">
        <img
          src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/${row.image}`}
          alt={`Emploi - ${row.idClasse?.nom}`}
          className="w-full h-full object-cover rounded-lg"
        />
      </div>
    )},
  ];

  const actions = [
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des emplois du temps</h1>
          <p className="mt-1 text-gray-500">Visualisez et gérez les emplois du temps par classe</p>
        </div>
        <Button onClick={() => { setForm({ idClasse: '', date: '', image: null }); setImagePreview(null); setShowModal(true); }} leftIcon="plus" disabled={loading}>
          Ajouter un emploi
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
            placeholder="Rechercher par nom de classe..."
            value={searchClasse}
            onChange={(e) => setSearchClasse(e.target.value)}
            leftIcon="search"
            className="max-w-md"
          />
          <Select
            options={[
              { value: '10', label: '10 par page' },
              { value: '25', label: '25 par page' },
              { value: '50', label: '50 par page' },
            ]}
            value={String(entriesPerPage)}
            onChange={(val) => { setEntriesPerPage(Number(val)); setCurrentPage(1); }}
            className="w-full sm:w-36"
          />
        </div>
      </Card>

      <Card>
        <Table
          columns={columns}
          data={filteredEmplois}
          keyExtractor={(row) => row._id}
          isLoading={loading}
          emptyMessage="Aucun emploi du temps trouvé"
          emptyIcon="calendar"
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
        onClose={() => { setShowModal(false); setForm({ idClasse: '', date: '', image: null }); setImagePreview(null); }}
        title="Ajouter un emploi du temps"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowModal(false); setForm({ idClasse: '', date: '', image: null }); setImagePreview(null); }} disabled={loading}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleAdd} loading={loading} disabled={!form.idClasse || !form.date || !form.image}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Classe"
              options={classeOptions}
              value={form.idClasse}
              onChange={(val) => setForm({ ...form, idClasse: val })}
              required
              disabled={classesLoading}
            />
            <Input
              label="Date de l'emploi du temps"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-text">Image de l'emploi du temps</label>
            <div className="mt-2 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-brand/50 transition-colors relative">
              {imagePreview ? (
                <div className="relative">
                  <img src={imagePreview} alt="Aperçu" className="max-h-48 mx-auto rounded-lg" />
                  <Button variant="ghost" size="sm" className="absolute top-2 right-2" onClick={() => { setForm({ ...form, image: null }); setImagePreview(null); }} leftIcon="trash">Retirer</Button>
                </div>
              ) : (
                <>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" id="emploi-image" />
                  <label htmlFor="emploi-image" className="cursor-pointer">
                    <Icon name="upload" size={32} className="mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-500">Cliquez ou glissez-déposez une image</p>
                    <p className="text-sm text-gray-400 mt-1">PNG, JPG, WEBP jusqu'à 5MB</p>
                  </label>
                </>
              )}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, emploiId: null })}
        title="Supprimer l'emploi du temps"
        message="Êtes-vous sûr de vouloir supprimer cet emploi du temps ? Cette action est irréversible."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        loading={loading}
      />
    </div>
  );
}

export default Emplois;