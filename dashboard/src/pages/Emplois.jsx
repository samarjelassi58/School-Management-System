import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAllEmploisAPI, deleteEmploiAPI } from '../redux/actions/emploi.actions';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import Icon from '../icons/Icon';

function Emplois() {
  const dispatch = useDispatch();
  const { emplois, loading, error } = useSelector((state) => state.emploi || {});

  const [showModal, setShowModal] = useState(false);
  const [searchClasse, setSearchClasse] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, emploiId: null });

  const storedToken = localStorage.getItem('token');

  useEffect(() => {
    if (storedToken) {
      dispatch(getAllEmploisAPI());
    }
  }, [dispatch, storedToken]);

  const handleDelete = (id) => {
    setDeleteConfirm({ isOpen: true, emploiId: id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.emploiId) {
      try {
        await dispatch(deleteEmploiAPI(deleteConfirm.emploiId));
        await dispatch(getAllEmploisAPI());
      } catch (err) {
        console.error('Erreur suppression:', err);
      }
    }
    setDeleteConfirm({ isOpen: false, emploiId: null });
  };

  const columns = [
    { key: 'classe', header: 'Classe', render: (row) => <span className="font-medium">{row.idClasse?.nom || 'Inconnue'}</span> },
    { key: 'date', header: 'Date', render: (row) => row.date ? new Date(row.date).toLocaleDateString('fr-FR') : 'Non disponible' },
    { key: 'image', header: 'Aperçu', render: (row) => (
      <div className="relative h-16 w-24">
        <img
          src={`http://localhost:5000/${row.image}`}
          alt={`Emploi - ${row.idClasse?.nom}`}
          className="w-full h-full object-cover rounded-lg"
        />
      </div>
    )},
  ];

  const actions = [
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  const filteredEmplois = emplois?.filter((emploi) =>
    emploi?.idClasse?.nom?.toLowerCase().includes(searchClasse.toLowerCase())
  ) || [];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des emplois du temps</h1>
          <p className="mt-1 text-gray-500">Visualisez et gérez les emplois du temps par classe</p>
        </div>
        <Button onClick={() => setShowModal(true)} leftIcon="plus">
          Ajouter un emploi
        </Button>
      </div>

      <Card className="mb-6">
        <Input
          placeholder="Rechercher par nom de classe..."
          value={searchClasse}
          onChange={(e) => setSearchClasse(e.target.value)}
          leftIcon="search"
          className="max-w-md"
        />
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
          striped
          hoverable
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Ajouter un emploi du temps"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="primary" leftIcon="check">Enregistrer</Button>
          </>
        }
      >
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Classe" required />
            <Input label="Date" type="date" required />
          </div>
          <div>
            <label className="label-text">Image de l'emploi du temps</label>
            <div className="mt-2 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-primary/50 transition-colors">
              <Icon name="upload" size={32} className="mx-auto text-gray-400 mb-2" />
              <p className="text-gray-500">Cliquez ou glissez-déposez une image</p>
              <p className="text-sm text-gray-400 mt-1">PNG, JPG jusqu'à 5MB</p>
              <input type="file" accept="image/*" className="hidden" />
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
      />
    </div>
  );
}

export default Emplois;