import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Select } from '../components/ui/Dropdown';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import Icon from '../icons/Icon';

function Classe() {
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const classes = [
    { id: 1, nom: '6ème A', niveau: '6ème', section: 'A', effectif: 35, capacite: 40, professeur: 'M. Dupont' },
    { id: 2, nom: '6ème B', niveau: '6ème', section: 'B', effectif: 32, capacite: 40, professeur: 'Mme Martin' },
    { id: 3, nom: '5ème A', niveau: '5ème', section: 'A', effectif: 38, capacite: 40, professeur: 'M. Bernard' },
    { id: 4, nom: '5ème B', niveau: '5ème', section: 'B', effectif: 36, capacite: 40, professeur: 'Mme Petit' },
    { id: 5, nom: '4ème A', niveau: '4ème', section: 'A', effectif: 34, capacite: 40, professeur: 'M. Moreau' },
    { id: 6, nom: '3ème A', niveau: '3ème', section: 'A', effectif: 30, capacite: 35, professeur: 'Mme Leroy' },
    { id: 7, nom: '2nde A', niveau: '2nde', section: 'A', effectif: 33, capacite: 35, professeur: 'M. Roux' },
    { id: 8, nom: '1ère S', niveau: '1ère', section: 'S', effectif: 28, capacite: 30, professeur: 'Mme Blanc' },
    { id: 9, nom: 'Terminale S', niveau: 'Terminale', section: 'S', effectif: 25, capacite: 30, professeur: 'M. Noir' },
  ];

  const handleView = (classe) => console.log('View:', classe);
  const handleEdit = (classe) => console.log('Edit:', classe);
  const handleStudents = (classe) => console.log('Students:', classe);

  const columns = [
    { key: 'nom', header: 'Classe', render: (row) => <span className="font-medium">{row.nom}</span> },
    { key: 'niveau', header: 'Niveau', render: (row) => <Badge variant="default">{row.niveau}</Badge> },
    { key: 'section', header: 'Section' },
    { key: 'effectif', header: 'Effectif', render: (row) => (
      <div className="flex items-center gap-2">
        <span className="font-medium">{row.effectif}</span>
        <span className="text-gray-400">/</span>
        <span className="text-gray-500">{row.capacite}</span>
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-primary" style={{ width: `${(row.effectif / row.capacite) * 100}%` }} />
        </div>
      </div>
    )},
    { key: 'professeur', header: 'Professeur principal' },
  ];

  const actions = [
    { label: 'Voir élèves', onClick: handleStudents, variant: 'ghost', icon: 'students' },
    { label: 'Modifier', onClick: handleEdit, variant: 'ghost', icon: 'edit' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Liste des classes</h1>
          <p className="mt-1 text-gray-500">Gérez les classes de l'établissement</p>
        </div>
        <Button onClick={() => setShowModal(true)} leftIcon="plus">
          Ajouter une classe
        </Button>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Rechercher par nom, niveau..."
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
          data={classes}
          keyExtractor={(row) => row.id}
          emptyMessage="Aucune classe trouvée"
          emptyIcon="folder"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil(classes.length / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: classes.length,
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
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="primary" leftIcon="check">Enregistrer</Button>
          </>
        }
      >
        <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Nom de la classe" required />
          <Select
            label="Niveau"
            options={[
              { value: '6eme', label: '6ème' },
              { value: '5eme', label: '5ème' },
              { value: '4eme', label: '4ème' },
              { value: '3eme', label: '3ème' },
              { value: '2nde', label: '2nde' },
              { value: '1ere', label: '1ère' },
              { value: 'term', label: 'Terminale' },
            ]}
            onChange={() => {}}
            required
          />
          <Input label="Section" required />
          <Input label="Capacité maximale" type="number" required />
          <Select
            label="Professeur principal"
            options={[
              { value: '', label: 'Sélectionner...' },
              { value: 'dup', label: 'M. Dupont' },
              { value: 'mar', label: 'Mme Martin' },
              { value: 'ber', label: 'M. Bernard' },
              { value: 'pet', label: 'Mme Petit' },
            ]}
            onChange={() => {}}
          />
          <Input label="Salle" />
        </form>
      </Modal>
    </div>
  );
}

export default Classe;