import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Textarea } from '../components/ui/FormFields';
import { Select } from '../components/ui/Dropdown';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { getRendezVousAPI, createRendezVousAPI, updateRendezVousAPI, clearRendezVousError } from '../redux/actions/rendezVous.actions';
import { getStudentsAPI } from '../redux/actions/student.actions';
import Icon from '../icons/Icon';

function RendezVous() {
  const dispatch = useDispatch();
  const { rendezVous, loading, creating, updating, error, pagination } = useSelector((state) => state.rendezVous || {});
  const { students = [], loading: studentsLoading } = useSelector((state) => state.student || {});

  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, rdvId: null });
  const [form, setForm] = useState({ studentId: '', dateSouhaitee: '', creneauSouhaite: '', motif: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [filterStatus, setFilterStatus] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [selectedRdv, setSelectedRdv] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getRendezVousAPI({ page: currentPage, limit: entriesPerPage, statut: filterStatus }));
      dispatch(getStudentsAPI(token));
    }
    return () => dispatch(clearRendezVousError());
  }, [dispatch, currentPage, entriesPerPage, filterStatus]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.studentId || !form.dateSouhaitee || !form.creneauSouhaite || !form.motif) return;

    try {
      await dispatch(createRendezVousAPI(form));
      setForm({ studentId: '', dateSouhaitee: '', creneauSouhaite: '', motif: '' });
      setShowModal(false);
    } catch (err) {
      console.error('Création rendez-vous:', err);
    }
  };

  const handleDelete = (id) => {
    setDeleteConfirm({ isOpen: true, rdvId: id });
  };

  const handleView = (rdv) => {
    setSelectedRdv(rdv);
    setShowViewModal(true);
  };

  const handleUpdateStatus = async (rdv, newStatut) => {
    try {
      await dispatch(updateRendezVousAPI(rdv._id, { statut: newStatut }));
    } catch (err) {
      console.error('Mise à jour statut:', err);
    }
  };

  const handleUpdateCreneau = async (rdv, creneauPropose) => {
    try {
      await dispatch(updateRendezVousAPI(rdv._id, { creneauPropose }));
    } catch (err) {
      console.error('Mise à jour créneau:', err);
    }
  };

  const confirmDelete = async () => {
    if (deleteConfirm.rdvId) {
      // Note: No DELETE endpoint on backend, so we just close the dialog
      // In a real app, you might call a different endpoint or show a message
      console.warn('DELETE endpoint not available for RendezVous');
    }
    setDeleteConfirm({ isOpen: false, rdvId: null });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return `${date.toLocaleDateString('fr-FR')} à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  };

  const filteredRdv = rendezVous.filter((rdv) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const parent = `${rdv.parentId?.prenom} ${rdv.parentId?.nom}`.toLowerCase();
      const student = `${rdv.studentId?.prenom} ${rdv.studentId?.nom}`.toLowerCase();
      const motif = (rdv.motif || '').toLowerCase();
      if (!parent.includes(query) && !student.includes(query) && !motif.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const columns = [
    { key: 'titre', header: 'Rendez-vous', render: (row) => <span className="font-medium">{`${row.studentId?.prenom} ${row.studentId?.nom} - ${row.motif?.substring(0, 30)}...`}</span> },
    { key: 'parent', header: 'Parent(s)', render: (row) => `${row.parentId?.prenom || ''} ${row.parentId?.nom || ''}`.trim() || 'Inconnu' },
    { key: 'eleve', header: 'Élève', render: (row) => `${row.studentId?.prenom || ''} ${row.studentId?.nom || ''}`.trim() || 'Inconnu' },
    { key: 'date', header: 'Date souhaitée', render: (row) => formatDate(row.dateSouhaitee) },
    { key: 'creneau', header: 'Créneau souhaité', render: (row) => row.creneauSouhaite },
    { key: 'statut', header: 'Statut', render: (row) => {
      const statusMap = {
        confirme: { variant: 'paid', label: 'Confirmé' },
        en_attente: { variant: 'pending', label: 'En attente' },
        annule: { variant: 'overdue', label: 'Annulé' },
      };
      return <Badge variant={statusMap[row.statut]?.variant || 'default'}>{statusMap[row.statut]?.label || row.statut}</Badge>;
    }},
  ];

  const actions = [
    { label: 'Voir', onClick: handleView, variant: 'ghost', icon: 'eye' },
  ];

  const studentOptions = [
    { value: '', label: 'Sélectionner un élève...' },
    ...students.map((s) => ({ value: s._id, label: `${s.prenom} ${s.nom} (${s.classe?.nom || 'Sans classe'})` })),
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des rendez-vous</h1>
          <p className="mt-1 text-gray-500">Planifiez et suivez les rencontres parents-enseignants</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" leftIcon="calendar" onClick={() => setViewMode('calendar')} disabled={viewMode === 'calendar'}>
            Calendrier
          </Button>
          <Button onClick={() => { setForm({ studentId: '', dateSouhaitee: '', creneauSouhaite: '', motif: '' }); setShowModal(true); }} leftIcon="plus" disabled={creating}>
            Nouveau RDV
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <Button variant="ghost" size="sm" onClick={() => dispatch(clearRendezVousError())}>Fermer</Button>
        </div>
      )}

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Rechercher par parent, élève, motif..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            leftIcon="search"
            className="flex-1"
          />
          <Select
            options={[
              { value: '', label: 'Tous les statuts' },
              { value: 'en_attente', label: 'En attente' },
              { value: 'confirme', label: 'Confirmés' },
              { value: 'annule', label: 'Annulés' },
            ]}
            value={filterStatus}
            onChange={(val) => { setFilterStatus(val); setCurrentPage(1); }}
            placeholder="Statut"
            className="w-full sm:w-40"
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
        {viewMode === 'list' ? (
          <>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand border-t-transparent" />
              </div>
            ) : filteredRdv.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Icon name="calendar" className="w-12 h-12 text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg">Aucun rendez-vous trouvé</p>
                <p className="text-gray-400 mt-1">{searchQuery || filterStatus ? 'Essayez de modifier vos filtres' : 'Aucun rendez-vous pour le moment'}</p>
              </div>
            ) : (
              <Table
                columns={columns}
                data={filteredRdv}
                keyExtractor={(row) => row._id}
                emptyMessage="Aucun rendez-vous trouvé"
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
            )}
          </>
        ) : (
          <div className="p-8 text-center">
            <Icon name="calendar" size={64} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-brand mb-2">Vue calendrier à venir</h3>
            <p className="text-gray-500">La vue calendrier sera disponible prochainement</p>
          </div>
        )}
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Nouveau rendez-vous"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={creating}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleAdd} loading={creating}>Planifier</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-6">
          <Select
            label="Élève concerné"
            options={studentOptions}
            value={form.studentId}
            onChange={(val) => setForm({ ...form, studentId: val })}
            required
            disabled={studentsLoading}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Date souhaitée"
              type="date"
              value={form.dateSouhaitee}
              onChange={(e) => setForm({ ...form, dateSouhaitee: e.target.value })}
              required
            />
            <Input
              label="Créneau souhaité"
              value={form.creneauSouhaite}
              onChange={(e) => setForm({ ...form, creneauSouhaite: e.target.value })}
              required
              placeholder="Ex: 17:00-17:30"
              maxLength={100}
            />
          </div>
          <Textarea
            label="Motif"
            value={form.motif}
            onChange={(e) => setForm({ ...form, motif: e.target.value })}
            rows={4}
            required
            maxLength={2000}
            placeholder="Motif du rendez-vous (3-2000 caractères)"
          />
        </form>
      </Modal>

      <Modal
        isOpen={showViewModal}
        onClose={() => { setShowViewModal(false); setSelectedRdv(null); }}
        title={`RDV : ${selectedRdv?.studentId?.prenom} ${selectedRdv?.studentId?.nom}`}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowViewModal(false); setSelectedRdv(null); }}>Fermer</Button>
          </>
        }
      >
        {selectedRdv && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Élève</p>
                <p className="font-medium">{selectedRdv.studentId?.prenom} {selectedRdv.studentId?.nom}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Parent</p>
                <p className="font-medium">{selectedRdv.parentId?.prenom} {selectedRdv.parentId?.nom}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Date souhaitée</p>
                <p className="font-medium">{formatDate(selectedRdv.dateSouhaitee)}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Créneau souhaité</p>
                <p className="font-medium">{selectedRdv.creneauSouhaite}</p>
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Motif</p>
              <p className="whitespace-pre-wrap">{selectedRdv.motif}</p>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Actions admin</h4>
              <div className="space-y-3">
                {selectedRdv.statut === 'en_attente' && (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon="check"
                      onClick={() => handleUpdateStatus(selectedRdv, 'confirme')}
                      disabled={updating}
                    >
                      Confirmer
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      leftIcon="x"
                      onClick={() => handleUpdateStatus(selectedRdv, 'annule')}
                      disabled={updating}
                    >
                      Annuler
                    </Button>
                  </div>
                )}
                {selectedRdv.statut === 'confirme' && (
                  <div className="text-green-600 font-medium">Rendez-vous confirmé</div>
                )}
                {selectedRdv.statut === 'annule' && (
                  <div className="text-red-600 font-medium">Rendez-vous annulé</div>
                )}
              </div>
            </div>
            {selectedRdv.creneauPropose && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700 mb-1">Créneau proposé par l'admin</p>
                <p className="font-medium text-blue-900">{selectedRdv.creneauPropose}</p>
              </div>
            )}
            {selectedRdv.reponseAdmin && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Réponse admin</p>
                <p className="whitespace-pre-wrap">{selectedRdv.reponseAdmin}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, rdvId: null })}
        title="Supprimer le rendez-vous"
        message="Il n'y a pas d'endpoint DELETE pour les rendez-vous côté backend. Voulez-vous annuler ce rendez-vous à la place (statut 'annule') ?"
        confirmLabel="Annuler le RDV"
        cancelLabel="Fermer"
        variant="danger"
        loading={updating}
      />
    </div>
  );
}

export default RendezVous;