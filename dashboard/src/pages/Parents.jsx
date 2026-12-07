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
import { getParentsAPI, ajouterParentAPI, updateParentAPI, deleteParentAPI, addParentChildAPI, deleteChildAssociationAPI } from '../redux/actions/parent.actions';
import { getStudentsAPI } from '../redux/actions/student.actions';
import Icon from '../icons/Icon';

function Parents() {
  const dispatch = useDispatch();
  const { parents, loading, error } = useSelector((state) => state.parent || {});
  const { students = [], loading: studentsLoading } = useSelector((state) => state.student || {});

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, parentId: null });
  const [form, setForm] = useState({ nom: '', prenom: '', login: '', motDePasse: '', enfants: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [selectedParent, setSelectedParent] = useState(null);
  const [editingParent, setEditingParent] = useState(null);
  const [showChildrenModal, setShowChildrenModal] = useState(false);
  const [childrenForm, setChildrenForm] = useState({ studentIds: [] });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getParentsAPI(token));
      dispatch(getStudentsAPI(token));
    }
  }, [dispatch]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.nom || !form.prenom || !form.login || !form.motDePasse || form.enfants.length === 0) return;
    try {
      await dispatch(ajouterParentAPI(form, localStorage.getItem('token')));
      setForm({ nom: '', prenom: '', login: '', motDePasse: '', enfants: [] });
      setShowModal(false);
    } catch (err) {
      console.error('Ajout parent:', err);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!editingParent) return;
    try {
      await dispatch(updateParentAPI(editingParent._id, form, localStorage.getItem('token')));
      setShowEditModal(false);
      setEditingParent(null);
    } catch (err) {
      console.error('Modification parent:', err);
    }
  };

  const handleDelete = (parent) => {
    setDeleteConfirm({ isOpen: true, parentId: parent._id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.parentId) {
      try {
        await dispatch(deleteParentAPI(deleteConfirm.parentId, localStorage.getItem('token')));
      } catch (err) {
        console.error('Suppression parent:', err);
      }
    }
    setDeleteConfirm({ isOpen: false, parentId: null });
  };

  const handleView = (parent) => {
    setSelectedParent(parent);
    setShowViewModal(true);
  };

  const openEditModal = (parent) => {
    setEditingParent(parent);
    setForm({
      nom: parent.nom || '',
      prenom: parent.prenom || '',
      login: parent.login || '',
      motDePasse: '',
      enfants: parent.enfants?.map(e => e._id) || []
    });
    setShowEditModal(true);
  };

  const openChildrenModal = (parent) => {
    setSelectedParent(parent);
    setChildrenForm({ studentIds: [] });
    setShowChildrenModal(true);
  };

  const handleAddChildren = async (e) => {
    e.preventDefault();
    if (!selectedParent || childrenForm.studentIds.length === 0) return;
    try {
      await dispatch(addParentChildAPI(selectedParent._id, childrenForm.studentIds, localStorage.getItem('token')));
      setShowChildrenModal(false);
      setSelectedParent(null);
    } catch (err) {
      console.error('Ajout enfants:', err);
    }
  };

  const handleRemoveChild = async (parentId, studentId) => {
    try {
      await dispatch(deleteChildAssociationAPI(parentId, studentId, localStorage.getItem('token')));
    } catch (err) {
      console.error('Suppression enfant:', err);
    }
  };

  const availableStudents = students?.filter((s) => !s.parent) || [];
  const parentChildren = selectedParent?.enfants || [];

  const filteredParents = parents?.filter((p) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const nom = (p.nom || '').toLowerCase();
      const prenom = (p.prenom || '').toLowerCase();
      const login = (p.login || '').toLowerCase();
      const email = (p.email || '').toLowerCase();
      if (!nom.includes(query) && !prenom.includes(query) && !login.includes(query) && !email.includes(query)) return false;
    }
    return true;
  }) || [];

  const columns = [
    { key: 'nom', header: 'Nom', render: (row) => <span className="font-medium">{row.nom}</span> },
    { key: 'prenom', header: 'Prénom', render: (row) => row.prenom },
    { key: 'login', header: 'Login', render: (row) => <span className="font-mono text-sm">{row.login}</span> },
    { key: 'email', header: 'Email', render: (row) => <span className="text-sm">{row.email || '-'}</span> },
    { key: 'enfants', header: 'Enfants', render: (row) => <Badge variant="default" size="sm">{row.enfants?.length || 0}</Badge> },
  ];

  const actions = [
    { label: 'Voir', onClick: handleView, variant: 'ghost', icon: 'eye' },
    { label: 'Modifier', onClick: openEditModal, variant: 'ghost', icon: 'edit' },
    { label: 'Enfants', onClick: openChildrenModal, variant: 'ghost', icon: 'group' },
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Liste des parents</h1>
          <p className="mt-1 text-gray-500">Gérez les parents d'élèves</p>
        </div>
        <Button onClick={() => { setForm({ nom: '', prenom: '', login: '', motDePasse: '', enfants: [] }); setShowModal(true); }} leftIcon="plus" disabled={loading}>
          Ajouter un parent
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
            placeholder="Rechercher par nom, prénom, login, email..."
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
          data={filteredParents}
          keyExtractor={(row) => row._id}
          isLoading={loading}
          emptyMessage="Aucun parent trouvé"
          emptyIcon="group"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil(filteredParents.length / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: filteredParents.length,
          }}
          striped
          hoverable
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Ajouter un parent"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={loading}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleAdd} loading={loading}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Nom" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required minLength={2} />
          <Input label="Prénom" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required />
          <Input label="Login" value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} required minLength={6} />
          <Input label="Mot de passe" type="password" value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} required minLength={6} />
          <div className="md:col-span-2">
            <label className="label-text">Enfants à associer (au moins un)</label>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {availableStudents.map((enfant) => (
                <label key={enfant._id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-2 focus:ring-brand/20"
                    checked={form.enfants.includes(enfant._id)}
                    onChange={(e) => setForm({
                      ...form,
                      enfants: e.target.checked
                        ? [...form.enfants, enfant._id]
                        : form.enfants.filter(id => id !== enfant._id)
                    })}
                  />
                  <span className="text-sm text-brand">{enfant.prenom} {enfant.nom} - {enfant.classe?.nom || 'Sans classe'}</span>
                </label>
              ))}
              {availableStudents.length === 0 && (
                <p className="text-sm text-gray-500">Aucun enfant disponible sans parent</p>
              )}
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingParent(null); }}
        title="Modifier le parent"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowEditModal(false); setEditingParent(null); }}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleEdit} loading={loading}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleEdit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Nom" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required minLength={2} />
          <Input label="Prénom" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required />
          <Input label="Login" value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} required minLength={6} />
          <Input label="Nouveau mot de passe (laisser vide pour ne pas changer)" type="password" value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} />
          <div className="md:col-span-2">
            <label className="label-text">Enfants associés</label>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {students?.map((enfant) => (
                <label key={enfant._id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-2 focus:ring-brand/20"
                    checked={form.enfants.includes(enfant._id)}
                    onChange={(e) => setForm({
                      ...form,
                      enfants: e.target.checked
                        ? [...form.enfants, enfant._id]
                        : form.enfants.filter(id => id !== enfant._id)
                    })}
                  />
                  <span className="text-sm text-brand">
                    {enfant.prenom} {enfant.nom} - {enfant.classe?.nom || 'Sans classe'}
                    {enfant.parent && enfant.parent._id !== editingParent?._id ? ' (déjà associé à un autre parent)' : ''}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showViewModal}
        onClose={() => { setShowViewModal(false); setSelectedParent(null); }}
        title={selectedParent ? `${selectedParent.prenom} ${selectedParent.nom}` : 'Détail parent'}
        size="lg"
        footer={
          <Button variant="outline" onClick={() => { setShowViewModal(false); setSelectedParent(null); }}>Fermer</Button>
        }
      >
        {selectedParent && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Nom</p><p className="font-medium">{selectedParent.nom}</p></div>
              <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Prénom</p><p className="font-medium">{selectedParent.prenom}</p></div>
              <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Login</p><p className="font-medium font-mono text-sm">{selectedParent.login}</p></div>
              <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Email</p><p className="font-medium">{selectedParent.email || '-'}</p></div>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Enfants ({selectedParent.enfants?.length || 0})</h4>
              <div className="space-y-2">
                {selectedParent.enfants?.map((enfant) => (
                  <div key={enfant._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-brand/10 flex items-center justify-center">
                        <Icon name="user" size={18} className="text-brand" />
                      </div>
                      <div>
                        <p className="font-medium text-brand">{enfant.prenom} {enfant.nom}</p>
                        <p className="text-sm text-gray-500">{enfant.classe?.nom || 'Sans classe'} - {enfant.login}</p>
                      </div>
                    </div>
                    <Badge variant="default">{enfant.genre === 'M' ? 'M' : 'F'}</Badge>
                  </div>
                ))}
                {(selectedParent.enfants?.length || 0) === 0 && (
                  <p className="text-gray-500 text-center py-4">Aucun enfant associé</p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showChildrenModal}
        onClose={() => { setShowChildrenModal(false); setSelectedParent(null); }}
        title={selectedParent ? `Gérer les enfants de ${selectedParent.prenom} ${selectedParent.nom}` : 'Gérer les enfants'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowChildrenModal(false); setSelectedParent(null); }}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleAddChildren} loading={loading} disabled={childrenForm.studentIds.length === 0}>
              Ajouter les sélectionnés
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddChildren} className="space-y-4">
          <div>
            <label className="label-text">Élèves sans parent à associer</label>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {availableStudents.map((enfant) => (
                <label key={enfant._id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-2 focus:ring-brand/20"
                    checked={childrenForm.studentIds.includes(enfant._id)}
                    onChange={(e) => setChildrenForm({
                      studentIds: e.target.checked
                        ? [...childrenForm.studentIds, enfant._id]
                        : childrenForm.studentIds.filter(id => id !== enfant._id)
                    })}
                  />
                  <span className="text-sm text-brand">{enfant.prenom} {enfant.nom} - {enfant.classe?.nom || 'Sans classe'}</span>
                </label>
              ))}
              {availableStudents.length === 0 && (
                <p className="text-sm text-gray-500">Aucun élève disponible sans parent</p>
              )}
            </div>
          </div>
          <div className="border-t pt-4">
            <h4 className="font-medium mb-2">Enfants actuels</h4>
            <div className="space-y-2">
              {parentChildren.map((enfant) => (
                <div key={enfant._id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm">{enfant.prenom} {enfant.nom}</span>
                  <Button variant="danger" size="xs" onClick={() => handleRemoveChild(selectedParent._id, enfant._id)} leftIcon="trash">
                    Dissocier
                  </Button>
                </div>
              ))}
              {parentChildren.length === 0 && <p className="text-gray-500 text-sm">Aucun enfant</p>}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, parentId: null })}
        title="Supprimer le parent"
        message="Êtes-vous sûr de vouloir supprimer ce parent ? Ses enfants seront dissociés. Cette action est irréversible."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        loading={loading}
      />
    </div>
  );
}

export default Parents;