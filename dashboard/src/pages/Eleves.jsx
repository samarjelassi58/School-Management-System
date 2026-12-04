import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Select } from '../components/ui/Dropdown';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { getStudentsAPI } from '../redux/actions/student.actions';
import Icon from '../icons/Icon';

function Eleves({ token }) {
  const dispatch = useDispatch();
  const { students, loading, error } = useSelector((state) => state.student || {});
  // Normalisation défensive : garantir un tableau pour éviter les TypeError au rendu
  const studentsList = Array.isArray(students) ? students : [];

  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [classFilter, setClassFilter] = useState('');

  const handleAddSuccess = () => {
    const storedToken = token || localStorage.getItem('token');
    if (storedToken) {
      dispatch(getStudentsAPI(storedToken));
    }
    setShowModal(false);
  };

  const handleEdit = (student) => {
    console.log('Edit student:', student);
  };

  const handleView = (student) => {
    console.log('View student:', student);
  };

  const handleDelete = (student) => {
    console.log('Delete student:', student);
  };

  const columns = [
    { key: 'matricule', header: 'Matricule', render: (row) => <span className="font-mono text-sm">{row.matricule}</span> },
    { key: 'nom', header: 'Nom', render: (row) => <span className="font-medium">{row.nom}</span> },
    { key: 'prenom', header: 'Prénom' },
    { key: 'classe', header: 'Classe', render: (row) => <Badge variant="default">{row.classe}</Badge> },
    { key: 'type', header: 'Type', render: (row) => <Badge variant="default">{row.type}</Badge> },
    { key: 'contact', header: 'Contact', render: (row) => <span className="font-mono text-sm">{row.contact}</span> },
    { key: 'email', header: 'Email', render: (row) => <span className="text-sm">{row.email}</span> },
  ];

  const actions = [
    { label: 'Voir', onClick: handleView, variant: 'ghost', icon: 'eye' },
    { label: 'Modifier', onClick: handleEdit, variant: 'ghost', icon: 'edit' },
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  const classOptions = [
    { value: '', label: 'Toutes les classes' },
    { value: '6eme', label: '6ème' },
    { value: '5eme', label: '5ème' },
    { value: '4eme', label: '4ème' },
    { value: '3eme', label: '3ème' },
    { value: '2nde', label: '2nde' },
    { value: '1ere', label: '1ère' },
    { value: 'term', label: 'Terminale' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Liste des élèves</h1>
          <p className="mt-1 text-gray-500">Gérez les élèves de l'établissement</p>
        </div>
        <Button onClick={() => setShowModal(true)} leftIcon="plus">
          Ajouter un élève
        </Button>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Rechercher par nom, prénom, matricule..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            leftIcon="search"
            className="flex-1"
          />
          <Select
            options={classOptions}
            value={classFilter}
            onChange={(val) => { setClassFilter(val); setCurrentPage(1); }}
            placeholder="Toutes les classes"
            className="w-full sm:w-48"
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
          data={studentsList}
          keyExtractor={(row) => row.id}
          isLoading={loading}
          emptyMessage="Aucun élève trouvé"
          emptyIcon="students"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil(studentsList.length / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: studentsList.length,
          }}
          striped
          hoverable
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Ajouter un élève"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="primary" leftIcon="check">Enregistrer</Button>
          </>
        }
      >
        <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Matricule" required />
          <Input label="Nom" required />
          <Input label="Prénom" required />
          <Select
            label="Classe"
            options={classOptions.slice(1)}
            onChange={() => {}}
            required
          />
          <Input label="Date de naissance" type="date" required />
          <Select
            label="Genre"
            options={[
              { value: 'M', label: 'Masculin' },
              { value: 'F', label: 'Féminin' },
            ]}
            onChange={() => {}}
            required
          />
          <Input label="Email" type="email" />
          <Input label="Téléphone" type="tel" />
          <Input label="Adresse" className="md:col-span-2" />
          <Input label="Nom du père" />
          <Input label="Nom de la mère" />
          <Input label="Contact père" type="tel" />
          <Input label="Contact mère" type="tel" />
          <Select
            label="Type d'hébergement"
            options={[
              { value: 'externe', label: 'Externe' },
              { value: 'interne', label: 'Interne' },
              { value: 'demi_pension', label: 'Demi-pension' },
            ]}
            onChange={() => {}}
          />
          <Select
            label="Transport"
            options={[
              { value: 'oui', label: 'Oui' },
              { value: 'non', label: 'Non' },
            ]}
            onChange={() => {}}
          />
        </form>
      </Modal>
    </div>
  );
}

export default Eleves;