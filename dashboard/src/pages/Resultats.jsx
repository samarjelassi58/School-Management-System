import React, { useState } from 'react';
import { Table } from '../components/ui/Table';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/FormFields';
import { Select } from '../components/ui/Dropdown';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import Icon from '../icons/Icon';

function Resultats() {
  const [selectedClass, setSelectedClass] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(10);

  const classes = [
    { id: 1, nom: '6ème A', effectif: 35 },
    { id: 2, nom: '6ème B', effectif: 32 },
    { id: 3, nom: '5ème A', effectif: 38 },
    { id: 4, nom: '5ème B', effectif: 36 },
    { id: 5, nom: '4ème A', effectif: 34 },
    { id: 6, nom: '3ème A', effectif: 30 },
    { id: 7, nom: '2nde A', effectif: 33 },
    { id: 8, nom: '1ère S', effectif: 28 },
    { id: 9, nom: 'Terminale S', effectif: 25 },
  ];

  const mockResultats = [
    { id: 1, eleve: 'KOUASSI Jean', matricule: 'ELEV001', matiere: 'Mathématiques', note: 15.5, coeff: 4, trimestre: 1, mention: 'Bien' },
    { id: 2, eleve: 'KONE Marie', matricule: 'ELEV002', matiere: 'Français', note: 17.0, coeff: 3, trimestre: 1, mention: 'Très Bien' },
    { id: 3, eleve: 'TRAORE Pierre', matricule: 'ELEV003', matiere: 'Anglais', note: 11.0, coeff: 2, trimestre: 1, mention: 'Passable' },
    { id: 4, eleve: 'BA Kouadio', matricule: 'ELEV004', matiere: 'SVT', note: 9.5, coeff: 3, trimestre: 1, mention: 'Insuffisant' },
    { id: 5, eleve: 'YAO Aminata', matricule: 'ELEV005', matiere: 'Physique', note: 13.5, coeff: 4, trimestre: 1, mention: 'Assez Bien' },
  ];

  const columns = [
    { key: 'eleve', header: 'Élève', render: (row) => <span className="font-medium">{row.eleve}</span> },
    { key: 'matricule', header: 'Matricule', render: (row) => <span className="font-mono text-sm">{row.matricule}</span> },
    { key: 'matiere', header: 'Matière' },
    { key: 'note', header: 'Note', render: (row) => <span className="font-bold text-lg">{row.note}/20</span> },
    { key: 'coeff', header: 'Coeff.', render: (row) => <Badge variant="default">{row.coeff}</Badge> },
    { key: 'trimestre', header: 'Trimestre', render: (row) => <Badge variant="default">{row.trimestre}<sup>er</sup></Badge> },
    { key: 'mention', header: 'Mention', render: (row) => {
      const mentionMap = {
        'Très Bien': { variant: 'paid' },
        'Bien': { variant: 'success' },
        'Assez Bien': { variant: 'info' },
        'Passable': { variant: 'warning' },
        'Insuffisant': { variant: 'overdue' },
      };
      return <Badge variant={mentionMap[row.mention]?.variant || 'default'}>{row.mention}</Badge>;
    }},
  ];

  const actions = [
    { label: 'Voir bulletin', onClick: () => {}, variant: 'ghost', icon: 'eye' },
    { label: 'Modifier', onClick: () => {}, variant: 'ghost', icon: 'edit' },
  ];

  const classOptions = [
    { value: '', label: 'Toutes les classes' },
    ...classes.map(c => ({ value: c.id, label: `${c.nom} (${c.effectif} élèves)` })),
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des résultats</h1>
          <p className="mt-1 text-gray-500">Consultez et gérez les notes des élèves</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" leftIcon="download">Exporter</Button>
          <Button variant="primary" leftIcon="plus">Ajouter une note</Button>
        </div>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Select
            options={classOptions}
            value={selectedClass}
            onChange={setSelectedClass}
            placeholder="Sélectionner une classe"
            className="flex-1 sm:w-64"
          />
          <Select
            options={[
              { value: '1', label: '1er Trimestre' },
              { value: '2', label: '2ème Trimestre' },
              { value: '3', label: '3ème Trimestre' },
            ]}
            value="1"
            onChange={() => {}}
            placeholder="Trimestre"
            className="w-full sm:w-48"
          />
          <Input
            placeholder="Rechercher par élève, matière..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon="search"
            className="flex-1"
          />
          <Select
            options={[
              { value: '10', label: '10 par page' },
              { value: '25', label: '25 par page' },
              { value: '50', label: '50 par page' },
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
          data={mockResultats}
          keyExtractor={(row) => row.id}
          emptyMessage="Aucun résultat trouvé pour cette classe"
          emptyIcon="pieChart"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil(mockResultats.length / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: mockResultats.length,
          }}
          striped
          hoverable
        />
      </Card>
    </div>
  );
}

export default Resultats;