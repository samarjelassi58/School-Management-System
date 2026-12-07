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
import { getAllAbsences, ajouterAbsence, supprimerAbsence } from '../redux/actions/absence.actions';
import { getClassesAPI, getMatieresParClasseAPI } from '../redux/actions/classe.actions';
import Icon from '../icons/Icon';

function Absences() {
  const dispatch = useDispatch();
  const { absences, loading, error } = useSelector((state) => state.absence || {});
  const { classes = [], loading: classesLoading } = useSelector((state) => state.classe || {});
  const { students = [], loading: studentsLoading } = useSelector((state) => state.student || {});

  const [selectedClass, setSelectedClass] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ ideleve: '', idmatiere: '', duree: '' });
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, absenceId: null });
  const [classesForStudent, setClassesForStudent] = useState([]);
  const [matieresForClass, setMatieresForClass] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getAllAbsences(token));
      dispatch(getClassesAPI(token));
    }
  }, [dispatch]);

  useEffect(() => {
    if (selectedClass) {
      const studentsInClass = students.filter(s => s.classe?._id === selectedClass);
      setClassesForStudent(studentsInClass);
    } else {
      setClassesForStudent([]);
    }
    setMatieresForClass([]);
    setForm({ ideleve: '', idmatiere: '', duree: '' });
  }, [selectedClass, students]);

  useEffect(() => {
    if (form.ideleve) {
      const student = students.find(s => s._id === form.ideleve);
      if (student?.classe?._id) {
        const token = localStorage.getItem('token');
        dispatch(getMatieresParClasseAPI(student.classe._id, token)).then((matieres) => {
          setMatieresForClass(matieres || []);
        });
      }
    } else {
      setMatieresForClass([]);
    }
  }, [form.ideleve, students, dispatch]);

  const handleDelete = (id) => {
    setDeleteConfirm({ isOpen: true, absenceId: id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.absenceId) {
      try {
        const token = localStorage.getItem('token');
        await dispatch(supprimerAbsence(deleteConfirm.absenceId, token));
      } catch (err) {
        console.error('Suppression absence:', err);
      }
    }
    setDeleteConfirm({ isOpen: false, absenceId: null });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.ideleve || !form.idmatiere || !form.duree) return;

    try {
      const token = localStorage.getItem('token');
      await dispatch(ajouterAbsence({ ideleve: form.ideleve, idmatiere: form.idmatiere, duree: Number(form.duree) }, token));
      setForm({ ideleve: '', idmatiere: '', duree: '' });
      setShowModal(false);
    } catch (err) {
      console.error('Ajout absence:', err);
    }
  };

  const classOptions = [
    { value: '', label: 'Toutes les classes' },
    ...classes.map((c) => ({ value: c._id, label: `${c.nom} (${c.nombreEleves || c.enfants?.length || 0} élèves)` })),
  ];

  const filteredAbsences = absences?.filter((a) => {
    if (selectedClass && a.ideleve?.classe?._id !== selectedClass) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const eleve = `${a.ideleve?.prenom || ''} ${a.ideleve?.nom || ''}`.toLowerCase();
      const matiere = (a.idmatiere?.nom || '').toLowerCase();
      const login = (a.ideleve?.login || '').toLowerCase();
      if (!eleve.includes(query) && !matiere.includes(query) && !login.includes(query)) return false;
    }
    return true;
  }) || [];

  const columns = [
    { key: 'eleve', header: 'Élève', render: (row) => <span className="font-medium">{`${row.ideleve?.prenom || ''} ${row.ideleve?.nom || ''}`.trim() || 'Inconnu'}</span> },
    { key: 'matricule', header: 'Matricule', render: (row) => <span className="font-mono text-sm">{row.ideleve?.login || '-'}</span> },
    { key: 'matiere', header: 'Matière', render: (row) => row.idmatiere?.nom || 'Inconnue' },
    { key: 'duree', header: 'Durée (h)', render: (row) => <span className="font-medium">{row.duree}</span> },
    { key: 'date', header: 'Date', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString('fr-FR') : '-' },
  ];

  const actions = [
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des absences</h1>
          <p className="mt-1 text-gray-500">Suivez et gérez les absences des élèves</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" leftIcon="download" disabled={loading}>Exporter</Button>
          <Button onClick={() => { setForm({ ideleve: '', idmatiere: '', duree: '' }); setShowModal(true); }} leftIcon="plus" disabled={loading || classesLoading || studentsLoading}>
            Enregistrer une absence
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center justify-between">
          <span>{error}</span>
        </div>
      )}

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Select
            options={classOptions}
            value={selectedClass}
            onChange={(val) => { setSelectedClass(val); setCurrentPage(1); }}
            placeholder="Sélectionner une classe"
            className="flex-1 sm:w-64"
            disabled={classesLoading}
          />
          <Input
            placeholder="Rechercher par élève, matricule, matière..."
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
          data={filteredAbsences}
          keyExtractor={(row) => row._id}
          isLoading={loading}
          emptyMessage="Aucune absence trouvée"
          emptyIcon="alert"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil(filteredAbsences.length / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: filteredAbsences.length,
          }}
          striped
          hoverable
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setForm({ ideleve: '', idmatiere: '', duree: '' }); }}
        title="Enregistrer une absence"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowModal(false); setForm({ ideleve: '', idmatiere: '', duree: '' }); }}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleAdd} loading={loading} disabled={!form.ideleve || !form.idmatiere || !form.duree}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Select
            label="Classe"
            options={classOptions}
            value={selectedClass}
            onChange={(val) => { setSelectedClass(val); setForm({ ...form, ideleve: '' }); }}
            required
            disabled={classesLoading}
          />
          <Select
            label="Élève"
            options={[
              { value: '', label: 'Sélectionner un élève...' },
              ...classesForStudent.map((s) => ({ value: s._id, label: `${s.prenom} ${s.nom} (${s.login})` })),
            ]}
            value={form.ideleve}
            onChange={(val) => setForm({ ...form, ideleve: val, idmatiere: '' })}
            required
            disabled={studentsLoading}
          />
          <Select
            label="Matière"
            options={[
              { value: '', label: 'Sélectionner une matière...' },
              ...matieresForClass.map((m) => ({ value: m._id, label: m.nom })),
            ]}
            value={form.idmatiere}
            onChange={(val) => setForm({ ...form, idmatiere: val })}
            required
            disabled={!form.ideleve}
          />
          <Input
            label="Durée (heures)"
            type="number"
            step="0.5"
            min="0.5"
            value={form.duree}
            onChange={(e) => setForm({ ...form, duree: e.target.value })}
            required
            className="md:col-span-2"
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, absenceId: null })}
        title="Supprimer l'absence"
        message="Êtes-vous sûr de vouloir supprimer cette absence ? Cette action est irréversible."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        loading={loading}
      />
    </div>
  );
}

export default Absences;