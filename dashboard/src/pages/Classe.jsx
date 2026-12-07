import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Select } from '../components/ui/Dropdown';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { getClassesAPI, createClasseAPI, updateClasseAPI, deleteClasseAPI, getMatieresParClasseAPI } from '../redux/actions/classe.actions';
import Icon from '../icons/Icon';

function Classe() {
  const dispatch = useDispatch();
  const { classes, loading, error, matieresParClasse } = useSelector((state) => state.classe || {});

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, classeId: null });
  const [form, setForm] = useState({ nom: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [selectedClasse, setSelectedClasse] = useState(null);
  const [editingClasse, setEditingClasse] = useState(null);
  const [showMatieresModal, setShowMatieresModal] = useState(false);
  const [matieresLoading, setMatieresLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getClassesAPI({ page: currentPage, limit: entriesPerPage }));
    }
  }, [dispatch, currentPage, entriesPerPage]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.nom) return;
    try {
      await dispatch(createClasseAPI({ nom: form.nom }, localStorage.getItem('token')));
      setForm({ nom: '' });
      setShowModal(false);
    } catch (err) {
      console.error('Ajout classe:', err);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!editingClasse) return;
    try {
      await dispatch(updateClasseAPI(editingClasse._id, { nom: form.nom }, localStorage.getItem('token')));
      setShowEditModal(false);
      setEditingClasse(null);
    } catch (err) {
      console.error('Modification classe:', err);
    }
  };

  const handleDelete = (classe) => {
    setDeleteConfirm({ isOpen: true, classeId: classe._id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.classeId) {
      try {
        await dispatch(deleteClasseAPI(deleteConfirm.classeId, localStorage.getItem('token')));
      } catch (err) {
        console.error('Suppression classe:', err);
      }
    }
    setDeleteConfirm({ isOpen: false, classeId: null });
  };

  const handleView = (classe) => {
    setSelectedClasse(classe);
    setShowViewModal(true);
  };

  const openEditModal = (classe) => {
    setEditingClasse(classe);
    setForm({ nom: classe.nom });
    setShowEditModal(true);
  };

  const openMatieresModal = async (classe) => {
    setSelectedClasse(classe);
    setMatieresLoading(true);
    try {
      await dispatch(getMatieresParClasseAPI(classe._id, localStorage.getItem('token')));
    } catch (err) {
      console.error('Récupération matières:', err);
    } finally {
      setMatieresLoading(false);
      setShowMatieresModal(true);
    }
  };

  const filteredClasses = classes?.filter((c) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const nom = (c.nom || '').toLowerCase();
      if (!nom.includes(query)) return false;
    }
    return true;
  }) || [];

  const columns = [
    { key: 'nom', header: 'Classe', render: (row) => <span className="font-medium">{row.nom}</span> },
    { key: 'effectif', header: 'Effectif', render: (row) => (
      <div className="flex items-center gap-2">
        <span className="font-medium">{row.nombreEleves || row.enfants?.length || 0}</span>
        <span className="text-gray-400">élèves</span>
      </div>
    )},
    { key: 'dateCreation', header: 'Créée le', render: (row) => row.dateCreation ? new Date(row.dateCreation).toLocaleDateString('fr-FR') : '-' },
  ];

  const actions = [
    { label: 'Voir', onClick: handleView, variant: 'ghost', icon: 'eye' },
    { label: 'Modifier', onClick: openEditModal, variant: 'ghost', icon: 'edit' },
    { label: 'Matières', onClick: openMatieresModal, variant: 'ghost', icon: 'book' },
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Liste des classes</h1>
          <p className="mt-1 text-gray-500">Gérez les classes de l'établissement</p>
        </div>
        <Button onClick={() => { setForm({ nom: '' }); setShowModal(true); }} leftIcon="plus" disabled={loading}>
          Ajouter une classe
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
          data={filteredClasses}
          keyExtractor={(row) => row._id}
          isLoading={loading}
          emptyMessage="Aucune classe trouvée"
          emptyIcon="folder"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil(filteredClasses.length / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: filteredClasses.length,
          }}
          striped
          hoverable
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Ajouter une classe"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={loading}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleAdd} loading={loading}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Nom de la classe" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required placeholder="Ex: 6ème A" maxLength={50} />
        </form>
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingClasse(null); }}
        title="Modifier la classe"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowEditModal(false); setEditingClasse(null); }}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleEdit} loading={loading}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleEdit} className="space-y-4">
          <Input label="Nom de la classe" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required placeholder="Ex: 6ème A" maxLength={50} />
        </form>
      </Modal>

      <Modal
        isOpen={showViewModal}
        onClose={() => { setShowViewModal(false); setSelectedClasse(null); }}
        title={selectedClasse ? selectedClasse.nom : 'Détail classe'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" leftIcon="book" onClick={() => { setShowViewModal(false); openMatieresModal(selectedClasse); }}>Voir matières</Button>
            <Button variant="outline" onClick={() => { setShowViewModal(false); setSelectedClasse(null); }}>Fermer</Button>
          </>
        }
      >
        {selectedClasse && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Nom</p><p className="font-medium text-xl">{selectedClasse.nom}</p></div>
              <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Effectif</p><p className="font-medium text-2xl text-brand">{selectedClasse.nombreEleves || selectedClasse.enfants?.length || 0}</p></div>
              <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Date de création</p><p className="font-medium">{selectedClasse.dateCreation ? new Date(selectedClasse.dateCreation).toLocaleDateString('fr-FR') : '-'}</p></div>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Liste des élèves ({selectedClasse.enfants?.length || 0})</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {selectedClasse.enfants?.map((eleve) => (
                  <div key={eleve._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-brand/10 flex items-center justify-center">
                        <Icon name="user" size={16} className="text-brand" />
                      </div>
                      <div>
                        <p className="font-medium text-brand text-sm">{eleve.nomComplet}</p>
                        <p className="text-xs text-gray-500">{eleve.dateNaissance ? new Date(eleve.dateNaissance).toLocaleDateString('fr-FR') : ''}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {(selectedClasse.enfants?.length || 0) === 0 && (
                  <p className="text-gray-500 text-center py-4">Aucun élève dans cette classe</p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showMatieresModal}
        onClose={() => { setShowMatieresModal(false); setSelectedClasse(null); }}
        title={selectedClasse ? `Matières de ${selectedClasse.nom}` : 'Matières'}
        size="md"
        footer={
          <Button variant="outline" onClick={() => { setShowMatieresModal(false); setSelectedClasse(null); }}>Fermer</Button>
        }
      >
        <div>
          {matieresLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand border-t-transparent" />
            </div>
          ) : (matieresParClasse?.length || 0) === 0 ? (
            <div className="text-center py-8">
              <Icon name="book" className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucune matière associée à cette classe</p>
            </div>
          ) : (
            <div className="space-y-2">
              {matieresParClasse.map((matiere) => (
                <div key={matiere._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-purple/10 flex items-center justify-center">
                      <Icon name="book" size={16} className="text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{matiere.nom}</p>
                      <p className="text-xs text-gray-500">Coefficient: {matiere.coefficient}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, classeId: null })}
        title="Supprimer la classe"
        message="Êtes-vous sûr de vouloir supprimer cette classe ? Cette action est irréversible et impossible si la classe contient des élèves, un emploi du temps ou des matières."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        loading={loading}
      />
    </div>
  );
}

export default Classe;