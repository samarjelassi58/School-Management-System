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
import { getStudentsAPI, ajouterEleveAPI, updateStudentAPI, deleteStudentAPI } from '../redux/actions/student.actions';
import { getClassesAPI } from '../redux/actions/classe.actions';
import Icon from '../icons/Icon';

function Eleves() {
  const dispatch = useDispatch();
  const { students, loading, error } = useSelector((state) => state.student || {});
  const { classes = [], loading: classesLoading } = useSelector((state) => state.classe || {});

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, studentId: null });
  const [form, setForm] = useState({
    login: '', nom: '', prenom: '', motDePasse: '', dateNaissance: '',
    classe: '', genre: '', email: '', telephone: '', adresse: '',
    nomPere: '', nomMere: '', contactPere: '', contactMere: '',
    typeHebergement: 'externe', transport: 'non'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [classFilter, setClassFilter] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getStudentsAPI({ page: currentPage, limit: entriesPerPage }));
      dispatch(getClassesAPI(token));
    }
  }, [dispatch, currentPage, entriesPerPage]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await dispatch(ajouterEleveAPI(form, localStorage.getItem('token')));
      setForm({
        login: '', nom: '', prenom: '', motDePasse: '', dateNaissance: '',
        classe: '', genre: '', email: '', telephone: '', adresse: '',
        nomPere: '', nomMere: '', contactPere: '', contactMere: '',
        typeHebergement: 'externe', transport: 'non'
      });
      setShowModal(false);
    } catch (err) {
      console.error('Ajout élève:', err);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    try {
      await dispatch(updateStudentAPI(editingStudent._id, form, localStorage.getItem('token')));
      setShowEditModal(false);
      setEditingStudent(null);
    } catch (err) {
      console.error('Modification élève:', err);
    }
  };

  const handleDelete = (student) => {
    setDeleteConfirm({ isOpen: true, studentId: student._id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.studentId) {
      try {
        await dispatch(deleteStudentAPI(deleteConfirm.studentId, localStorage.getItem('token')));
      } catch (err) {
        console.error('Suppression élève:', err);
      }
    }
    setDeleteConfirm({ isOpen: false, studentId: null });
  };

  const handleView = (student) => {
    setSelectedStudent(student);
    setShowViewModal(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setForm({
      login: student.login || '',
      nom: student.nom || '',
      prenom: student.prenom || '',
      motDePasse: '',
      dateNaissance: student.dateNaissance ? new Date(student.dateNaissance).toISOString().split('T')[0] : '',
      classe: student.classe?._id || '',
      genre: student.genre || '',
      email: student.email || '',
      telephone: student.telephone || '',
      adresse: student.adresse || '',
      nomPere: student.nomPere || '',
      nomMere: student.nomMere || '',
      contactPere: student.contactPere || '',
      contactMere: student.contactMere || '',
      typeHebergement: student.typeHebergement || 'externe',
      transport: student.transport || 'non'
    });
    setShowEditModal(true);
  };

  const filteredStudents = students?.filter((s) => {
    if (classFilter && s.classe?._id !== classFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const nom = (s.nom || '').toLowerCase();
      const prenom = (s.prenom || '').toLowerCase();
      const login = (s.login || '').toLowerCase();
      if (!nom.includes(query) && !prenom.includes(query) && !login.includes(query)) return false;
    }
    return true;
  }) || [];

  const studentsList = Array.isArray(filteredStudents) ? filteredStudents : [];

  const columns = [
    { key: 'matricule', header: 'Matricule', render: (row) => <span className="font-mono text-sm">{row.login || row._id?.substring(0, 8)}</span> },
    { key: 'nom', header: 'Nom', render: (row) => <span className="font-medium">{row.nom}</span> },
    { key: 'prenom', header: 'Prénom', render: (row) => row.prenom },
    { key: 'classe', header: 'Classe', render: (row) => <Badge variant="default" size="sm">{row.classe?.nom || 'Non affectée'}</Badge> },
    { key: 'dateNaissance', header: 'Naissance', render: (row) => row.dateNaissance ? new Date(row.dateNaissance).toLocaleDateString('fr-FR') : '-' },
    { key: 'email', header: 'Email', render: (row) => <span className="text-sm">{row.email || '-'}</span> },
  ];

  const actions = [
    { label: 'Voir', onClick: handleView, variant: 'ghost', icon: 'eye' },
    { label: 'Modifier', onClick: openEditModal, variant: 'ghost', icon: 'edit' },
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  const classOptions = [
    { value: '', label: 'Toutes les classes' },
    ...classes.map((c) => ({ value: c._id, label: c.nom })),
  ];

  const classeOptionsForForm = classes.map((c) => ({ value: c._id, label: c.nom }));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Liste des élèves</h1>
          <p className="mt-1 text-gray-500">Gérez les élèves de l'établissement</p>
        </div>
        <Button onClick={() => { 
          setForm({
            login: '', nom: '', prenom: '', motDePasse: '', dateNaissance: '',
            classe: '', genre: '', email: '', telephone: '', adresse: '',
            nomPere: '', nomMere: '', contactPere: '', contactMere: '',
            typeHebergement: 'externe', transport: 'non'
          }); 
          setEditingStudent(null);
          setShowModal(true); 
        }} leftIcon="plus" disabled={loading}>
          Ajouter un élève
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
            disabled={classesLoading}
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
          data={studentsList}
          keyExtractor={(row) => row._id}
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
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={loading}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleAdd} loading={loading}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Login" value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} required minLength={6} placeholder="Login (min 6 caractères)" />
          <Input label="Mot de passe" type="password" value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} required minLength={6} placeholder="Mot de passe (min 6 caractères)" />
          <Input label="Nom" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required minLength={2} placeholder="Nom" />
          <Input label="Prénom" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required placeholder="Prénom" />
          <Input label="Date de naissance" type="date" value={form.dateNaissance} onChange={(e) => setForm({ ...form, dateNaissance: e.target.value })} required />
          <Select
            label="Classe"
            options={classeOptionsForForm}
            value={form.classe}
            onChange={(val) => setForm({ ...form, classe: val })}
            required
            disabled={classesLoading}
          />
          <Select
            label="Genre"
            options={[
              { value: 'M', label: 'Masculin' },
              { value: 'F', label: 'Féminin' },
            ]}
            value={form.genre}
            onChange={(val) => setForm({ ...form, genre: val })}
            required
          />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" />
          <Input label="Téléphone" type="tel" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} placeholder="Téléphone" />
          <Input label="Adresse" className="md:col-span-2" value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} placeholder="Adresse" />
          <Input label="Nom du père" value={form.nomPere} onChange={(e) => setForm({ ...form, nomPere: e.target.value })} placeholder="Nom du père" />
          <Input label="Nom de la mère" value={form.nomMere} onChange={(e) => setForm({ ...form, nomMere: e.target.value })} placeholder="Nom de la mère" />
          <Input label="Contact père" type="tel" value={form.contactPere} onChange={(e) => setForm({ ...form, contactPere: e.target.value })} placeholder="Contact père" />
          <Input label="Contact mère" type="tel" value={form.contactMere} onChange={(e) => setForm({ ...form, contactMere: e.target.value })} placeholder="Contact mère" />
          <Select
            label="Type d'hébergement"
            options={[
              { value: 'externe', label: 'Externe' },
              { value: 'interne', label: 'Interne' },
              { value: 'demi_pension', label: 'Demi-pension' },
            ]}
            value={form.typeHebergement}
            onChange={(val) => setForm({ ...form, typeHebergement: val })}
          />
          <Select
            label="Transport"
            options={[
              { value: 'oui', label: 'Oui' },
              { value: 'non', label: 'Non' },
            ]}
            value={form.transport}
            onChange={(val) => setForm({ ...form, transport: val })}
          />
        </form>
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingStudent(null); }}
        title="Modifier l'élève"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowEditModal(false); setEditingStudent(null); }}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleEdit} loading={loading}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleEdit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Login" value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} required minLength={6} />
          <Input label="Nom" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required minLength={2} />
          <Input label="Prénom" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required />
          <Input label="Date de naissance" type="date" value={form.dateNaissance} onChange={(e) => setForm({ ...form, dateNaissance: e.target.value })} />
          <Select
            label="Classe"
            options={classeOptionsForForm}
            value={form.classe}
            onChange={(val) => setForm({ ...form, classe: val })}
            disabled={classesLoading}
          />
          <Select
            label="Genre"
            options={[
              { value: 'M', label: 'Masculin' },
              { value: 'F', label: 'Féminin' },
            ]}
            value={form.genre}
            onChange={(val) => setForm({ ...form, genre: val })}
          />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Téléphone" type="tel" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
          <Input label="Adresse" className="md:col-span-2" value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} />
          <Input label="Nom du père" value={form.nomPere} onChange={(e) => setForm({ ...form, nomPere: e.target.value })} />
          <Input label="Nom de la mère" value={form.nomMere} onChange={(e) => setForm({ ...form, nomMere: e.target.value })} />
          <Input label="Contact père" type="tel" value={form.contactPere} onChange={(e) => setForm({ ...form, contactPere: e.target.value })} />
          <Input label="Contact mère" type="tel" value={form.contactMere} onChange={(e) => setForm({ ...form, contactMere: e.target.value })} />
          <Select
            label="Type d'hébergement"
            options={[
              { value: 'externe', label: 'Externe' },
              { value: 'interne', label: 'Interne' },
              { value: 'demi_pension', label: 'Demi-pension' },
            ]}
            value={form.typeHebergement}
            onChange={(val) => setForm({ ...form, typeHebergement: val })}
          />
          <Select
            label="Transport"
            options={[
              { value: 'oui', label: 'Oui' },
              { value: 'non', label: 'Non' },
            ]}
            value={form.transport}
            onChange={(val) => setForm({ ...form, transport: val })}
          />
        </form>
      </Modal>

      <Modal
        isOpen={showViewModal}
        onClose={() => { setShowViewModal(false); setSelectedStudent(null); }}
        title={selectedStudent ? `${selectedStudent.prenom} ${selectedStudent.nom}` : 'Détail élève'}
        size="lg"
        footer={
          <Button variant="outline" onClick={() => { setShowViewModal(false); setSelectedStudent(null); }}>Fermer</Button>
        }
      >
        {selectedStudent && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Matricule</p><p className="font-medium">{selectedStudent.login}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Nom complet</p><p className="font-medium">{selectedStudent.prenom} {selectedStudent.nom}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Classe</p><p className="font-medium">{selectedStudent.classe?.nom || 'Non affectée'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Date de naissance</p><p className="font-medium">{selectedStudent.dateNaissance ? new Date(selectedStudent.dateNaissance).toLocaleDateString('fr-FR') : '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Genre</p><p className="font-medium">{selectedStudent.genre === 'M' ? 'Masculin' : selectedStudent.genre === 'F' ? 'Féminin' : '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Email</p><p className="font-medium">{selectedStudent.email || '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Téléphone</p><p className="font-medium">{selectedStudent.telephone || '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Adresse</p><p className="font-medium">{selectedStudent.adresse || '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Père</p><p className="font-medium">{selectedStudent.nomPere || '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Mère</p><p className="font-medium">{selectedStudent.nomMere || '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Contact père</p><p className="font-medium">{selectedStudent.contactPere || '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Contact mère</p><p className="font-medium">{selectedStudent.contactMere || '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Hébergement</p><p className="font-medium">{selectedStudent.typeHebergement || '-'}</p></div>
            <div className="bg-gray-50 p-4 rounded-lg"><p className="text-sm text-gray-500">Transport</p><p className="font-medium">{selectedStudent.transport === 'oui' ? 'Oui' : 'Non'}</p></div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, studentId: null })}
        title="Supprimer l'élève"
        message="Êtes-vous sûr de vouloir supprimer cet élève ? Cette action est irréversible."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        loading={loading}
      />
    </div>
  );
}

export default Eleves;