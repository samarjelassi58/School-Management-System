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
import { getClassResults, createResult, deleteResult, updateResult } from '../redux/actions/resultat.actions';
import { getClassesAPI, getMatieresParClasseAPI } from '../redux/actions/classe.actions';
import { getStudentsAPI } from '../redux/actions/student.actions';
import Icon from '../icons/Icon';

function Resultats() {
  const dispatch = useDispatch();
  const { results, loading, error } = useSelector((state) => state.resultat || {});
  const { classes = [], loading: classesLoading } = useSelector((state) => state.classe || {});
  const { students = [], loading: studentsLoading } = useSelector((state) => state.student || {});

  const [selectedClass, setSelectedClass] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(20);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ studentId: '', subjectId: '', note1: '', note2: '' });
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, resultId: null });
  const [studentsInClass, setStudentsInClass] = useState([]);
  const [matieresInClass, setMatieresInClass] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getClassesAPI(token));
      dispatch(getStudentsAPI(token));
    }
  }, [dispatch]);

  useEffect(() => {
    if (selectedClass) {
      const token = localStorage.getItem('token');
      dispatch(getClassResults(selectedClass, token)).then((data) => {
        if (data?.students) {
          setStudentsInClass(data.students.map((s) => ({ ...s.student, moyenneGenerale: s.moyenneGenerale, results: s.results })));
        }
      });
      dispatch(getMatieresParClasseAPI(selectedClass, token)).then((matieres) => {
        setMatieresInClass(matieres || []);
      });
    } else {
      setStudentsInClass([]);
      setMatieresInClass([]);
    }
    setForm({ studentId: '', subjectId: '', note1: '', note2: '' });
  }, [selectedClass, dispatch]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.studentId || !form.subjectId || !form.note1 || !form.note2) return;

    try {
      const token = localStorage.getItem('token');
      await dispatch(createResult({ studentId: form.studentId, subjectId: form.subjectId, note1: Number(form.note1), note2: Number(form.note2) }, token));
      setForm({ studentId: '', subjectId: '', note1: '', note2: '' });
      setShowModal(false);
    } catch (err) {
      console.error('Ajout résultat:', err);
    }
  };

  const handleDelete = (id) => {
    setDeleteConfirm({ isOpen: true, resultId: id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.resultId) {
      try {
        const token = localStorage.getItem('token');
        await dispatch(deleteResult(deleteConfirm.resultId, token));
      } catch (err) {
        console.error('Suppression résultat:', err);
      }
    }
    setDeleteConfirm({ isOpen: false, resultId: null });
  };

  const classOptions = [
    { value: '', label: 'Sélectionner une classe...' },
    ...classes.map((c) => ({ value: c._id, label: `${c.nom} (${c.nombreEleves || c.enfants?.length || 0} élèves)` })),
  ];

  const filteredResults = results?.filter((r) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const eleve = `${r.ideleve?.prenom || ''} ${r.ideleve?.nom || ''}`.toLowerCase();
      const matiere = (r.idmatiere?.nom || '').toLowerCase();
      const login = (r.ideleve?.login || '').toLowerCase();
      if (!eleve.includes(query) && !matiere.includes(query) && !login.includes(query)) return false;
    }
    return true;
  }) || [];

  const columns = [
    { key: 'eleve', header: 'Élève', render: (row) => <span className="font-medium">{`${row.ideleve?.prenom || ''} ${row.ideleve?.nom || ''}`.trim() || 'Inconnu'}</span> },
    { key: 'matricule', header: 'Matricule', render: (row) => <span className="font-mono text-sm">{row.ideleve?.login || '-'}</span> },
    { key: 'matiere', header: 'Matière', render: (row) => row.idmatiere?.nom || 'Inconnue' },
    { key: 'note', header: 'Notes', render: (row) => <span className="font-medium">{row.note1}/20 - {row.note2}/20</span> },
    { key: 'moyenne', header: 'Moyenne', render: (row) => <span className="font-bold text-lg text-primary">{row.moyenne}/20</span> },
    { key: 'coeff', header: 'Coeff.', render: (row) => <Badge variant="default">{row.idmatiere?.coefficient || '-'}</Badge> },
  ];

  const actions = [
    { label: 'Modifier', onClick: () => {}, variant: 'ghost', icon: 'edit' },
    { label: 'Supprimer', onClick: handleDelete, variant: 'danger', icon: 'trash' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-brand">Gestion des résultats</h1>
          <p className="mt-1 text-gray-500">Consultez et gérez les notes des élèves</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" leftIcon="download" disabled={loading}>Exporter</Button>
          <Button onClick={() => { setForm({ studentId: '', subjectId: '', note1: '', note2: '' }); setShowModal(true); }} leftIcon="plus" disabled={loading || !selectedClass}>
            Ajouter une note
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
            placeholder="Rechercher par élève, matière, matricule..."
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
          data={filteredResults}
          keyExtractor={(row) => row._id}
          isLoading={loading}
          emptyMessage={selectedClass ? "Aucun résultat pour cette classe" : "Sélectionnez une classe pour voir les résultats"}
          emptyIcon="pieChart"
          actions={actions}
          pagination={{
            currentPage,
            totalPages: Math.ceil(filteredResults.length / entriesPerPage) || 1,
            onPageChange: setCurrentPage,
            pageSize: entriesPerPage,
            totalItems: filteredResults.length,
          }}
          striped
          hoverable
        />
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setForm({ studentId: '', subjectId: '', note1: '', note2: '' }); }}
        title="Ajouter une note"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => { setShowModal(false); setForm({ studentId: '', subjectId: '', note1: '', note2: '' }); }}>Annuler</Button>
            <Button variant="primary" leftIcon="check" onClick={handleAdd} loading={loading} disabled={!form.studentId || !form.subjectId || !form.note1 || !form.note2}>Enregistrer</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Select
            label="Élève"
            options={[
              { value: '', label: 'Sélectionner un élève...' },
              ...studentsInClass.map((s) => ({ value: s._id, label: `${s.prenom} ${s.nom} (${s.login})` })),
            ]}
            value={form.studentId}
            onChange={(val) => setForm({ ...form, studentId: val })}
            required
            disabled={studentsLoading}
          />
          <Select
            label="Matière"
            options={[
              { value: '', label: 'Sélectionner une matière...' },
              ...matieresInClass.map((m) => ({ value: m._id, label: `${m.nom} (coeff ${m.coefficient})` })),
            ]}
            value={form.subjectId}
            onChange={(val) => setForm({ ...form, subjectId: val })}
            required
          />
          <Input
            label="Note 1 / 20"
            type="number"
            min="0"
            max="20"
            step="0.25"
            value={form.note1}
            onChange={(e) => setForm({ ...form, note1: e.target.value })}
            required
          />
          <Input
            label="Note 2 / 20"
            type="number"
            min="0"
            max="20"
            step="0.25"
            value={form.note2}
            onChange={(e) => setForm({ ...form, note2: e.target.value })}
            required
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, resultId: null })}
        title="Supprimer le résultat"
        message="Êtes-vous sûr de vouloir supprimer ce résultat ? Cette action est irréversible."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger"
        loading={loading}
      />
    </div>
  );
}

export default Resultats;