import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getStudentsAPI } from '../redux/actions/student.actions';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Select } from '../components/ui/Dropdown';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import Icon from '../icons/Icon';

function Parents({ token }) {
  const dispatch = useDispatch();
  const { students, loading, error } = useSelector((state) => state.student || {});

  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedParentId, setSelectedParentId] = useState(null);
  const [refresh, setRefresh] = useState(false);

  const storedToken = token || localStorage.getItem('token');

  useEffect(() => {
    if (storedToken) {
      dispatch(getStudentsAPI(storedToken));
    }
  }, [dispatch, storedToken, refresh]);

  const availableEnfants = students?.filter((student) => !student.parent) || [];

  const handleParentClick = (parentId) => {
    setSelectedParentId(parentId);
  };

  const handleView = (parent) => {
    setSelectedParentId(parent.id);
  };

  const handleEdit = (parent) => {
    console.log('Edit parent:', parent);
  };

  const columns = [
    { key: 'nom', header: 'Nom', render: (row) => <span className="font-medium">{row.nom}</span> },
    { key: 'prenom', header: 'Prénom' },
    { key: 'email', header: 'Email', render: (row) => <span className="text-sm">{row.email}</span> },
    { key: 'telephone', header: 'Téléphone', render: (row) => <span className="font-mono text-sm">{row.telephone}</span> },
    { key: 'enfants', header: 'Enfants', render: (row) => <Badge variant="default">{row.enfants?.length || 0}</Badge> },
    { key: 'profession', header: 'Profession' },
    { key: 'revenu', header: 'Revenu', render: (row) => <span className="font-medium">{row.revenu ? `${row.revenu.toLocaleString()} FCFA` : '-'}</span> },
  ];

  const actions = [
    { label: 'Voir enfants', onClick: handleView, variant: 'ghost', icon: 'group' },
    { label: 'Modifier', onClick: handleEdit, variant: 'ghost', icon: 'edit' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Liste des parents</h1>
          <p className="mt-1 text-gray-500">Gérez les parents d'élèves</p>
        </div>
        <Button onClick={() => setShowModal(true)} leftIcon="plus" disabled={loading}>
          Ajouter un parent
        </Button>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Rechercher par nom, prénom, email..."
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
            placeholder="10 par page"
            className="w-full sm:w-40"
          />
        </div>
      </Card>

      <Card>
        <Table
          columns={columns}
          data={students?.filter(s => s.parent) || []}
          keyExtractor={(row) => row.id}
          isLoading={loading}
          emptyMessage="Aucun parent trouvé"
          emptyIcon="group"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil((students?.filter(s => s.parent).length || 0) / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: students?.filter(s => s.parent).length || 0,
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
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="primary" leftIcon="check">Enregistrer</Button>
          </>
        }
      >
        <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Nom du père" required />
          <Input label="Nom de la mère" required />
          <Input label="Email" type="email" required />
          <Input label="Téléphone" type="tel" required />
          <Input label="Profession du père" />
          <Input label="Profession de la mère" />
          <Input label="Revenu annuel" type="number" />
          <Input label="Adresse" className="md:col-span-2" />
          <div className="md:col-span-2">
            <label className="label-text">Enfants à associer</label>
            <div className="space-y-2">
              {availableEnfants.map((enfant) => (
                <label key={enfant.id} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-2 focus:ring-primary/20" />
                  <span className="text-sm text-brand">{enfant.nom} {enfant.prenom} - {enfant.classe}</span>
                </label>
              ))}
              {availableEnfants.length === 0 && (
                <p className="text-sm text-gray-500">Aucun enfant disponible sans parent</p>
              )}
            </div>
          </div>
        </form>
      </Modal>

      {selectedParentId && (
        <Modal
          isOpen={true}
          onClose={() => { setSelectedParentId(null); setRefresh(prev => !prev); }}
          title="Enfants du parent"
          size="md"
          footer={
            <Button variant="primary" onClick={() => { setSelectedParentId(null); setRefresh(prev => !prev); }}>
              Fermer
            </Button>
          }
        >
          <div className="space-y-3">
            {students?.filter(s => s.parent?.id === selectedParentId).map((enfant) => (
              <div key={enfant.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon name="user" size={18} className="text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-brand">{enfant.nom} {enfant.prenom}</p>
                    <p className="text-sm text-gray-500">{enfant.classe} - {enfant.matricule}</p>
                  </div>
                </div>
                <Badge variant="default">{enfant.type}</Badge>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

export default Parents;