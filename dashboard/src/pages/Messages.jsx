import React, { useState } from 'react';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Textarea } from '../components/ui/FormFields';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Dropdown';
import Icon from '../icons/Icon';

function Messages() {
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [filterStatus, setFilterStatus] = useState('');

  const mockMessages = [
    { id: 1, expediteur: 'KOUASSI Jean (Parent)', sujet: 'Absence de mon fils', message: 'Bonjour, mon fils KOUASSI Pierre (ELEV001) sera absent demain pour rendez-vous médical.', date: '2024-01-15 08:30', lu: false, type: 'parent' },
    { id: 2, expediteur: 'Mme MARTIN (Professeure)', sujet: 'Réunion parents', message: 'Rappel : réunion parents-enseignants le 5 juin à 18h.', date: '2024-01-14 14:20', lu: true, type: 'enseignant' },
    { id: 3, expediteur: 'Administration', sujet: 'Inscription cantine', message: 'Les inscriptions pour la cantine sont ouvertes jusqu\'au 20 janvier.', date: '2024-01-13 10:00', lu: true, type: 'admin' },
    { id: 4, expediteur: 'TRAORE Fatou (Parent)', sujet: 'Bulletin de notes', message: 'Quand les bulletins du 1er trimestre seront-ils disponibles ?', date: '2024-01-12 16:45', lu: false, type: 'parent' },
    { id: 5, expediteur: 'M. DUPONT (Professeur)', sujet: 'Devoir maison', message: 'Le devoir de mathématiques est à rendre pour vendredi.', date: '2024-01-11 09:15', lu: true, type: 'enseignant' },
  ];

  const columns = [
    { key: 'expediteur', header: 'Expéditeur', render: (row) => <span className="font-medium">{row.expediteur}</span> },
    { key: 'sujet', header: 'Sujet', render: (row) => <span className={row.lu ? '' : 'font-semibold'}>{row.sujet}</span> },
    { key: 'date', header: 'Date', render: (row) => new Date(row.date).toLocaleString('fr-FR') },
    { key: 'lu', header: 'Statut', render: (row) => <Badge variant={row.lu ? 'paid' : 'pending'}>{row.lu ? 'Lu' : 'Non lu'}</Badge> },
  ];

  const actions = [
    { label: 'Lire', onClick: () => {}, variant: 'ghost', icon: 'eye' },
    { label: 'Répondre', onClick: () => {}, variant: 'primary', icon: 'reply' },
    { label: 'Supprimer', onClick: () => {}, variant: 'danger', icon: 'trash' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Messagerie</h1>
          <p className="mt-1 text-gray-500">Communiquez avec les parents et enseignants</p>
        </div>
        <Button onClick={() => setShowModal(true)} leftIcon="plus">
          Nouveau message
        </Button>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Rechercher par expéditeur, sujet..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            leftIcon="search"
            className="flex-1"
          />
          <Select
            options={[
              { value: '', label: 'Tous les statuts' },
              { value: 'lu', label: 'Lus' },
              { value: 'non_lu', label: 'Non lus' },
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
        <Table
          columns={columns}
          data={mockMessages}
          keyExtractor={(row) => row.id}
          emptyMessage="Aucun message trouvé"
          emptyIcon="message"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil(mockMessages.length / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: mockMessages.length,
          }}
          striped
          hoverable
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Nouveau message"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button variant="primary" leftIcon="paperPlane">Envoyer</Button>
          </>
        }
      >
        <form className="space-y-6">
          <Select
            label="Destinataire(s)"
            options={[
              { value: '', label: 'Sélectionner...' },
              { value: 'parents', label: 'Tous les parents' },
              { value: 'enseignants', label: 'Tous les enseignants' },
              { value: 'classe_6a', label: 'Classe 6ème A' },
              { value: 'classe_6b', label: 'Classe 6ème B' },
            ]}
            onChange={() => {}}
            required
          />
          <Input label="Sujet" required />
          <Textarea label="Message" rows={6} required />
        </form>
      </Modal>
    </div>
  );
}

export default Messages;