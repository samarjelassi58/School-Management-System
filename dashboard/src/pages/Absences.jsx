import React, { useState } from 'react';
import { Table } from '../components/ui/Table';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/FormFields';
import { Select } from '../components/ui/Dropdown';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import Icon from '../icons/Icon';

function Absences() {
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

  const mockAbsences = [
    { id: 1, eleve: 'KOUASSI Jean', matricule: 'ELEV001', date: '2024-01-15', matiere: 'Mathématiques', type: 'non_justifiee', justificatif: null },
    { id: 2, eleve: 'KONE Marie', matricule: 'ELEV002', date: '2024-01-15', matiere: 'Français', type: 'justifiee', justificatif: 'Certificat médical' },
    { id: 3, eleve: 'TRAORE Pierre', matricule: 'ELEV003', date: '2024-01-14', matiere: 'Anglais', type: 'retard', justificatif: null },
    { id: 4, eleve: 'BA Kouadio', matricule: 'ELEV004', date: '2024-01-14', matiere: 'SVT', type: 'non_justifiee', justificatif: null },
    { id: 5, eleve: 'YAO Aminata', matricule: 'ELEV005', date: '2024-01-13', matiere: 'Physique', type: 'justifiee', justificatif: 'Décès familial' },
  ];

  const columns = [
    { key: 'eleve', header: 'Élève', render: (row) => <span className="font-medium">{row.eleve}</span> },
    { key: 'matricule', header: 'Matricule', render: (row) => <span className="font-mono text-sm">{row.matricule}</span> },
    { key: 'date', header: 'Date', render: (row) => new Date(row.date).toLocaleDateString('fr-FR') },
    { key: 'matiere', header: 'Matière' },
    { key: 'type', header: 'Type', render: (row) => {
      const typeMap = {
        non_justifiee: { variant: 'overdue', label: 'Non justifiée' },
        justifiee: { variant: 'paid', label: 'Justifiée' },
        retard: { variant: 'warning', label: 'Retard' },
      };
      const config = typeMap[row.type] || { variant: 'default', label: row.type };
      return <Badge variant={config.variant}>{config.label}</Badge>;
    }},
    { key: 'justificatif', header: 'Justificatif', render: (row) => row.justificatif || <span className="text-gray-400">—</span> },
  ];

  const actions = [
    { label: 'Voir détails', onClick: () => {}, variant: 'ghost', icon: 'eye' },
    { label: 'Justifier', onClick: () => {}, variant: 'primary', icon: 'check' },
  ];

  const classOptions = [
    { value: '', label: 'Toutes les classes' },
    ...classes.map(c => ({ value: c.id, label: `${c.nom} (${c.effectif} élèves)` })),
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des absences</h1>
          <p className="mt-1 text-gray-500">Suivez et gérez les absences des élèves</p>
        </div>
        <Button variant="secondary" leftIcon="download">
          Exporter
        </Button>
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
          <Input
            placeholder="Rechercher par élève, matricule..."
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
          data={mockAbsences}
          keyExtractor={(row) => row.id}
          emptyMessage="Aucune absence trouvée pour cette classe"
          emptyIcon="alert"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil(mockAbsences.length / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: mockAbsences.length,
          }}
          striped
          hoverable
        />
      </Card>
    </div>
  );
}

export default Absences;