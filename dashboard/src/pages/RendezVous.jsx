import React, { useState } from 'react';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Select } from '../components/ui/Dropdown';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import Icon from '../icons/Icon';
function RendezVous() {
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [filterStatus, setFilterStatus] = useState('');
  const [viewMode, setViewMode] = useState('list');

  const mockRendezVous = [
    { id: 1, titre: 'Réunion parents KOUASSI', parent: 'M. KOUASSI (Père de Jean)', enseignant: 'Mme MARTIN', date: '2024-01-20 17:00', duree: 30, statut: 'confirme', motif: 'Bilan trimestriel' },
    { id: 2, titre: 'Rencontre TRAORE', parent: 'Mme TRAORE (Mère de Pierre)', enseignant: 'M. DUPONT', date: '2024-01-22 18:30', duree: 20, statut: 'en_attente', motif: 'Difficultés en maths' },
    { id: 3, titre: 'Conseil de classe 6ème A', parent: 'Collectif', enseignant: 'Équipe pédagogique', date: '2024-01-25 14:00', duree: 60, statut: 'confirme', motif: 'Conseil de classe' },
    { id: 4, titre: 'Entretien BA', parent: 'M. BA (Père de Kouadio)', enseignant: 'Mme PETIT', date: '2024-01-18 16:00', duree: 25, statut: 'annule', motif: 'Comportement' },
    { id: 5, titre: 'Suivi YAO', parent: 'Mme YAO (Mère d\'Aminata)', enseignant: 'M. ROUX', date: '2024-01-28 17:30', duree: 30, statut: 'confirme', motif: 'Orientation' },
  ];

  const columns = [
    { key: 'titre', header: 'Rendez-vous', render: (row) => <span className="font-medium">{row.titre}</span> },
    { key: 'parent', header: 'Parent(s)' },
    { key: 'enseignant', header: 'Enseignant' },
    { key: 'date', header: 'Date & Heure', render: (row) => {
      const date = new Date(row.date);
      return `${date.toLocaleDateString('fr-FR')} à ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    }},
    { key: 'duree', header: 'Durée', render: (row) => `${row.duree} min` },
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
    { label: 'Voir', onClick: () => {}, variant: 'ghost', icon: 'eye' },
    { label: 'Modifier', onClick: () => {}, variant: 'ghost', icon: 'edit' },
    { label: 'Annuler', onClick: () => {}, variant: 'danger', icon: 'calendar' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des rendez-vous</h1>
          <p className="mt-1 text-gray-500">Planifiez et suivez les rencontres parents-enseignants</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" leftIcon="calendar" onClick={() => setViewMode('calendar')}>
            Calendrier
          </Button>
          <Button onClick={() => setShowModal(true)} leftIcon="plus">
            Nouveau RDV
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Rechercher par parent, enseignant, motif..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            leftIcon="search"
            className="flex-1"
          />
          <Select
            options={[
              { value: '', label: 'Tous les statuts' },
              { value: 'confirme', label: 'Confirmés' },
              { value: 'en_attente', label: 'En attente' },
              { value: 'annule', label: 'Annulés' },
            ]}
            value={filterStatus}
            onChange={setFilterStatus}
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
          <Table
            columns={columns}
            data={mockRendezVous}
            keyExtractor={(row) => row.id}
            emptyMessage="Aucun rendez-vous trouvé"
            emptyIcon="calendar"
            actions={actions}
            pagination={{
              currentPage,
              totalPages: Math.ceil(mockRendezVous.length / entriesPerPage) || 1,
              onPageChange: setCurrentPage,
              pageSize: entriesPerPage,
              totalItems: mockRendezVous.length,
            }}
            striped
            hoverable
          />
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
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="primary" leftIcon="check">Planifier</Button>
          </>
        }
      >
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Titre" required />
            <Select
              label="Type"
              options={[
                { value: '', label: 'Sélectionner...' },
                { value: 'individuel', label: 'Individuel' },
                { value: 'collectif', label: 'Collectif (Conseil de classe)' },
              ]}
              onChange={() => {}}
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Parent(s)"
              options={[
                { value: '', label: 'Sélectionner...' },
                { value: 'kouassi', label: 'M. KOUASSI (Père de Jean - 6ème A)' },
                { value: 'traore', label: 'Mme TRAORE (Mère de Pierre - 6ème B)' },
                { value: 'ba', label: 'M. BA (Père de Kouadio - 5ème A)' },
                { value: 'yao', label: 'Mme YAO (Mère d\'Aminata - 4ème A)' },
              ]}
              onChange={() => {}}
              required
            />
            <Select
              label="Enseignant"
              options={[
                { value: '', label: 'Sélectionner...' },
                { value: 'martin', label: 'Mme MARTIN (Français - 6ème)' },
                { value: 'dupont', label: 'M. DUPONT (Mathématiques - 6ème)' },
                { value: 'petit', label: 'Mme PETIT (Anglais - 5ème)' },
                { value: 'roux', label: 'M. ROUX (SVT - 4ème)' },
              ]}
              onChange={() => {}}
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Date" type="date" required />
            <Input label="Heure" type="time" required />
            <Input label="Durée (min)" type="number" value="30" required />
          </div>
          <Input label="Motif" required />
          <textarea label="Notes" rows={3} placeholder="Notes additionnelles..." className="field-control" />
        </form>
      </Modal>
    </div>
  );
}

export default RendezVous;