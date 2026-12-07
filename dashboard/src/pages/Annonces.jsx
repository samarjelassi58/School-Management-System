import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Textarea } from '../components/ui/FormFields';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Dropdown';
import { getAnnoncesAPI, createAnnonceAPI, deleteAnnonceAPI, clearAnnonceError } from '../redux/actions/annonce.actions';
import { getClassesAPI } from '../redux/actions/classe.actions';
import Icon from '../icons/Icon';

function Annonces() {
  const dispatch = useDispatch();
  const { annonces, loading, creating, deleting, error, pagination } = useSelector((state) => state.annonce || {});
  const { classes = [], loading: classesLoading } = useSelector((state) => state.classe || {});

  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, annonceId: null });
  const [form, setForm] = useState({ titre: '', contenu: '', classe: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [selectedAnnonce, setSelectedAnnonce] = useState(null);

  const storedToken = localStorage.getItem('token');

  useEffect(() => {
    if (storedToken) {
      dispatch(getAnnoncesAPI({ page: currentPage, limit: entriesPerPage }));
      dispatch(getClassesAPI(storedToken));
    }
  }, [dispatch, storedToken, currentPage, entriesPerPage]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.titre || !form.contenu) return;

    try {
      await dispatch(createAnnonceAPI({ titre: form.titre, contenu: form.contenu, classe: form.classe || null }));
      setForm({ titre: '', contenu: '', classe: '' });
      setShowModal(false);
    } catch (err) {
      console.error('Création annonce:', err);
    }
  };

  const handleDelete = (id) => {
    setDeleteConfirm({ isOpen: true, annonceId: id });
  };

  const handleView = (annonce) => {
    setSelectedAnnonce(annonce);
    setShowViewModal(true);
  };

  const confirmDelete = async () => {
    if (deleteConfirm.annonceId) {
      try {
        await dispatch(deleteAnnonceAPI(deleteConfirm.annonceId));
      } catch (err) {
        console.error('Suppression annonce:', err);
      }
    }
    setDeleteConfirm({ isOpen: false, annonceId: null });
  };

  const columns = [
    { key: 'titre', header: 'Titre', render: (row) => <span className="font-medium">{row.titre}</span> },
    {
      key: 'auteur',
      header: 'Auteur',
      render: (row) => {
        const auteur = row.auteur;
        if (!auteur) return 'Inconnu';
        return `${auteur.prenom || ''} ${auteur.nom || ''}`.trim() || 'Inconnu';
      },
    },
    {
      key: 'classe',
      header: 'Classe',
      render: (row) => {
        if (!row.classe) return <span className="text-gray-400">Générale</span>;
        return <Badge variant="default" size="sm">{row.classe.nom}</Badge>;
      },
    },
    { key: 'createdAt', header: 'Date', render: (row) => new Date(row.createdAt).toLocaleDateString('fr-FR') },
  ];

  const actions = [
    { label: 'Voir', onClick: handleView, variant: 'ghost', icon: 'eye' },
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  const classOptions = [
    { value: '', label: 'Toutes classes (générale)' },
    ...classes.map((c) => ({ value: c._id, label: c.nom })),
  ];

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des annonces</h1>
          <p className="mt-1 text-gray-500">Créez et gérez les annonces de l'établissement</p>
        </div>
        <Button onClick={() => { setForm({ titre: '', contenu: '', classe: '' }); setShowModal(true); }} leftIcon="plus" disabled={creating}>
          Nouvelle annonce
        </Button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-danger-light text-danger text-sm" role="alert">
          {error}
          <Button variant="ghost" size="sm" className="ml-2" onClick={() => dispatch(clearAnnonceError())}>
            Fermer
          </Button>
        </div>
      )}

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Rechercher par titre, contenu..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            leftIcon="search"
            className="flex-1"
          />
          <Select
            options={[
              { value: '10', label: '10 par page' },
              { value: '20', label: '20 par page' },
              { value: '50', label: '50 par page' },
              { value: '100', label: '100 par page' },
            ]}
            value={String(entriesPerPage)}
            onChange={(val) => { setEntriesPerPage(Number(val)); setCurrentPage(1); }}
            placeholder="Par page"
            className="w-full sm:w-36"
          />
        </div>
      </Card>

      <Card>
        <Table
          columns={columns}
          data={annonces}
          keyExtractor={(row) => row._id}
          isLoading={loading}
          emptyMessage="Aucune annonce trouvée"
          emptyIcon="notification"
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
        title="Nouvelle annonce"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="primary" leftIcon="check" loading={creating}>
              Publier
            </Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-6">
          <Input
            label="Titre"
            value={form.titre}
            onChange={(e) => setForm({ ...form, titre: e.target.value })}
            required
            maxLength={120}
            placeholder="Titre de l'annonce (3-120 caractères)"
          />
          <Select
            label="Classe concernée (optionnel)"
            options={classOptions}
            value={form.classe}
            onChange={(val) => setForm({ ...form, classe: val })}
            placeholder="Sélectionner une classe (laisser vide pour générale)"
            searchable={classes.length > 10}
          />
          <Textarea
            label="Contenu"
            value={form.contenu}
            onChange={(e) => setForm({ ...form, contenu: e.target.value })}
            rows={6}
            required
            maxLength={2000}
            placeholder="Contenu de l'annonce (1-2000 caractères)"
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, annonceId: null })}
        title="Supprimer l'annonce"
        message="Êtes-vous sûr de vouloir supprimer cette annonce ? Cette action est irréversible."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        loading={deleting}
      />

      <Modal
        isOpen={showViewModal}
        onClose={() => { setShowViewModal(false); setSelectedAnnonce(null); }}
        title={selectedAnnonce?.titre || 'Détail de l\'annonce'}
        size="lg"
        footer={
          <Button variant="outline" onClick={() => { setShowViewModal(false); setSelectedAnnonce(null); }}>Fermer</Button>
        }
      >
        {selectedAnnonce && (
          <div className="space-y-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Auteur</p>
              <p className="font-medium">{selectedAnnonce.auteur?.prenom} {selectedAnnonce.auteur?.nom}</p>
              <p className="text-sm text-gray-500">{selectedAnnonce.auteur?.role === 'admin' ? 'Administrateur' : 'Autre'}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Classe concernée</p>
              <p className="font-medium">{selectedAnnonce.classe?.nom || 'Générale (toutes les classes)'}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Date de publication</p>
              <p className="font-medium">{formatDate(selectedAnnonce.createdAt)}</p>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Contenu</h4>
              <div className="prose prose-sm max-w-none whitespace-pre-wrap text-gray-900">
                {selectedAnnonce.contenu}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Annonces;