import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Table } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/FormFields';
import { Textarea } from '../components/ui/FormFields';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Dropdown';
import { getMessagesAPI, createAdminMessageAPI, replyMessageAPI, markAsReadAPI, clearMessageError } from '../redux/actions/message.actions';
import { getParentsAPI } from '../redux/actions/parent.actions';
import Icon from '../icons/Icon';

function Messages() {
  const dispatch = useDispatch();
  const { messages, loading, creating, replying, markingRead, error, pagination } = useSelector((state) => state.message);
  const { parents, loading: parentsLoading } = useSelector((state) => state.parent);

  const [showModal, setShowModal] = useState(false);
  const [showReadModal, setShowReadModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [formData, setFormData] = useState({ parentId: '', objet: '', contenu: '' });
  const [replyContent, setReplyContent] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    dispatch(getMessagesAPI({ page: currentPage, limit: entriesPerPage }));
    dispatch(getParentsAPI(token));
    return () => dispatch(clearMessageError());
  }, [currentPage, entriesPerPage, dispatch]);

  useEffect(() => {
    if (filterStatus !== undefined) {
      setCurrentPage(1);
    }
  }, [filterStatus]);

  const handleCreateMessage = async (e) => {
    e.preventDefault();
    try {
      await dispatch(createAdminMessageAPI(formData));
      setShowModal(false);
      setFormData({ parentId: '', objet: '', contenu: '' });
      dispatch(getMessagesAPI({ page: 1, limit: entriesPerPage }));
    } catch (err) {
      // Error handled by reducer
    }
  };

  const handleReadMessage = async (message) => {
    setSelectedMessage(message);
    if (!message.lu) {
      try {
        await dispatch(markAsReadAPI(message._id));
        dispatch(getMessagesAPI({ page: currentPage, limit: entriesPerPage }));
      } catch (err) {
        // Error handled by reducer
      }
    }
    setShowReadModal(true);
  };

  const handleReplyMessage = async (e) => {
    e.preventDefault();
    if (!selectedMessage) return;
    try {
      await dispatch(replyMessageAPI(selectedMessage._id, replyContent));
      setShowReplyModal(false);
      setReplyContent('');
      dispatch(getMessagesAPI({ page: currentPage, limit: entriesPerPage }));
    } catch (err) {
      // Error handled by reducer
    }
  };

  const openReplyModal = (message) => {
    setSelectedMessage(message);
    setReplyContent('');
    setShowReplyModal(true);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getLastExchange = (echanges) => {
    if (!Array.isArray(echanges) || echanges.length === 0) return null;
    return echanges[echanges.length - 1];
  };

  const getExpediteur = (message) => {
    const lastExchange = getLastExchange(message.echanges);
    if (lastExchange) {
      const auteur = lastExchange.auteur;
      const roleLabel = lastExchange.role === 'admin' ? 'Admin' : 'Parent';
      return `${auteur?.prenom} ${auteur?.nom} (${roleLabel})`;
    }
    // Fallback to parent
    return `${message.parent?.prenom} ${message.parent?.nom} (Parent)`;
  };

  const getLastDate = (message) => {
    const lastExchange = getLastExchange(message.echanges);
    return lastExchange?.date || message.createdAt;
  };

  const filteredMessages = messages.filter((msg) => {
    if (filterStatus === 'lu' && !msg.lu) return false;
    if (filterStatus === 'non_lu' && msg.lu) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const expediteur = getExpediteur(msg).toLowerCase();
      const sujet = (msg.objet || '').toLowerCase();
      const contenu = msg.echanges?.[0]?.contenu?.toLowerCase() || '';
      if (!expediteur.includes(query) && !sujet.includes(query) && !contenu.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const columns = [
    { key: 'expediteur', header: 'Expéditeur', render: (row) => <span className="font-medium">{getExpediteur(row)}</span> },
    { key: 'sujet', header: 'Sujet', render: (row) => <span className={row.lu ? '' : 'font-semibold'}>{row.objet}</span> },
    { key: 'date', header: 'Dernier message', render: (row) => formatDate(getLastDate(row)) },
    { key: 'lu', header: 'Statut', render: (row) => <Badge variant={row.lu ? 'paid' : 'pending'}>{row.lu ? 'Lu' : 'Non lu'}</Badge> },
  ];

  const actions = [
    { label: 'Lire', onClick: handleReadMessage, variant: 'ghost', icon: 'eye' },
    { label: 'Répondre', onClick: openReplyModal, variant: 'primary', icon: 'reply' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Messagerie</h1>
          <p className="mt-1 text-gray-500">Communiquez avec les parents</p>
        </div>
        <Button onClick={() => { setFormData({ parentId: '', objet: '', contenu: '' }); setShowModal(true); }} leftIcon="plus">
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
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand border-t-transparent" />
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Icon name="message" className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">Aucun message trouvé</p>
            <p className="text-gray-400 mt-1">{searchQuery || filterStatus ? 'Essayez de modifier vos filtres' : 'Aucun message pour le moment'}</p>
          </div>
        ) : (
          <Table
            columns={columns}
            data={filteredMessages}
            keyExtractor={(row) => row._id}
            emptyMessage="Aucun message trouvé"
            emptyIcon="message"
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
      </Card>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <Button variant="ghost" size="sm" onClick={() => dispatch(clearMessageError())}>Fermer</Button>
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Nouveau message"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={creating}>Annuler</Button>
            <Button variant="primary" leftIcon="paperPlane" onClick={handleCreateMessage} loading={creating}>Envoyer</Button>
          </>
        }
      >
        <form onSubmit={handleCreateMessage} className="space-y-6">
          <Select
            label="Parent destinataire"
            options={[
              { value: '', label: 'Sélectionner un parent...' },
              ...parents.map((p) => ({ value: p._id, label: `${p.nom} ${p.prenom} (${p.email})` })),
            ]}
            value={formData.parentId}
            onChange={(val) => setFormData({ ...formData, parentId: val })}
            required
            disabled={parentsLoading}
          />
          <Input
            label="Sujet"
            value={formData.objet}
            onChange={(e) => setFormData({ ...formData, objet: e.target.value })}
            required
            maxLength={120}
            placeholder="Objet du message (3-120 caractères)"
          />
          <Textarea
            label="Message"
            value={formData.contenu}
            onChange={(e) => setFormData({ ...formData, contenu: e.target.value })}
            rows={6}
            required
            maxLength={2000}
            placeholder="Contenu du message (1-2000 caractères)"
          />
        </form>
      </Modal>

      <Modal
        isOpen={showReadModal}
        onClose={() => { setShowReadModal(false); setSelectedMessage(null); }}
        title={selectedMessage?.objet || 'Message'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowReadModal(false); setSelectedMessage(null); }}>Fermer</Button>
            <Button variant="primary" leftIcon="reply" onClick={() => { setShowReadModal(false); openReplyModal(selectedMessage); }}>Répondre</Button>
          </>
        }
      >
        {selectedMessage && (
          <div className="space-y-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Expéditeur initial</p>
              <p className="font-medium">{selectedMessage.parent?.prenom} {selectedMessage.parent?.nom}</p>
              <p className="text-sm text-gray-500">{selectedMessage.parent?.email}</p>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Historique des échanges</h4>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {Array.isArray(selectedMessage.echanges) && selectedMessage.echanges.map((echange, idx) => (
                  <div
                    key={echange._id || idx}
                    className={`flex gap-3 ${echange.role === 'admin' ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`flex-1 max-w-[80%] p-3 rounded-2xl ${echange.role === 'admin' ? 'bg-brand text-white rounded-tr-sm' : 'bg-gray-100 text-gray-900 rounded-tl-sm'}`}
                    >
                      <div className="flex items-center gap-2 text-xs mb-1 opacity-80">
                        <span className="font-medium">{echange.auteur?.prenom} {echange.auteur?.nom}</span>
                        <span>•</span>
                        <span>{echange.role === 'admin' ? 'Admin' : 'Parent'}</span>
                        <span>•</span>
                        <span>{formatDate(echange.date)}</span>
                      </div>
                      <p className="whitespace-pre-wrap">{echange.contenu}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showReplyModal}
        onClose={() => { setShowReplyModal(false); setSelectedMessage(null); setReplyContent(''); }}
        title={`Répondre à : ${selectedMessage?.objet || ''}`}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowReplyModal(false); setSelectedMessage(null); setReplyContent(''); }}>Annuler</Button>
            <Button variant="primary" leftIcon="paperPlane" onClick={handleReplyMessage} loading={replying} disabled={!replyContent.trim()}>Envoyer</Button>
          </>
        }
      >
        <form onSubmit={handleReplyMessage} className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">Sujet</p>
            <p className="font-medium">{selectedMessage?.objet}</p>
          </div>
          <Textarea
            label="Votre réponse"
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            rows={6}
            required
            maxLength={2000}
            placeholder="Tapez votre réponse ici (1-2000 caractères)"
          />
        </form>
      </Modal>
    </div>
  );
}

export default Messages;