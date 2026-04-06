import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const emptySubject = { subjectName: '', termGrade: '', examGrade: '' };

export default function ReportsPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [terms, setTerms] = useState([]);
  const [reports, setReports] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    studentId: '',
    termId: '',
    teacherComment: '',
    adminComment: '',
    subjects: [{ ...emptySubject }]
  });

  const canEdit = user?.role === 'Admin' || user?.role === 'Teacher';

  const resetForm = (studentsData = students, termsData = terms) => {
    setEditingId(null);
    setForm({
      studentId: String(studentsData[0]?.id || ''),
      termId: String(termsData[0]?.id || ''),
      teacherComment: '',
      adminComment: '',
      subjects: [{ ...emptySubject }]
    });
  };

  const loadData = async () => {
    const [studentsRes, termsRes, reportsRes] = await Promise.all([
      api.get('/students'),
      api.get('/terms'),
      api.get('/reports')
    ]);
    setStudents(studentsRes.data);
    setTerms(termsRes.data);
    setReports(reportsRes.data);
    if (!editingId) {
      resetForm(studentsRes.data, termsRes.data);
    }
  };

  useEffect(() => {
    loadData().catch((err) => setError(err.response?.data?.message || 'Unable to load reports'));
  }, []);

  const updateSubject = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      subjects: prev.subjects.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    }));
  };

  const addSubjectRow = () => {
    setForm((prev) => ({ ...prev, subjects: [...prev.subjects, { ...emptySubject }] }));
  };

  const removeSubjectRow = (index) => {
    setForm((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((_, i) => i !== index).length
        ? prev.subjects.filter((_, i) => i !== index)
        : [{ ...emptySubject }]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const payload = {
      studentId: Number(form.studentId),
      termId: Number(form.termId),
      teacherComment: form.teacherComment,
      adminComment: form.adminComment,
      subjects: form.subjects
        .filter((item) => item.subjectName.trim())
        .map((item) => ({
          subjectName: item.subjectName.trim(),
          termGrade: Number(item.termGrade),
          examGrade: Number(item.examGrade)
        }))
    };

    try {
      if (editingId) {
        await api.put(`/reports/${editingId}`, payload);
        setMessage('Report updated successfully.');
      } else {
        await api.post('/reports', payload);
        setMessage('Report created successfully.');
      }
      await loadData();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save report');
    }
  };

  const startEdit = async (reportId) => {
    setError('');
    setMessage('');
    const { data } = await api.get(`/reports/${reportId}`);
    const selectedStudent = students.find((student) => student.studentCode === data.student.studentCode);
    const selectedTerm = terms.find((term) => term.name === data.term.name);
    setEditingId(reportId);
    setForm({
      studentId: String(selectedStudent?.id || ''),
      termId: String(selectedTerm?.id || ''),
      teacherComment: data.teacherComment || '',
      adminComment: data.adminComment || '',
      subjects: data.subjects.map((subject) => ({
        subjectName: subject.subjectName,
        termGrade: subject.termGrade,
        examGrade: subject.examGrade
      }))
    });
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm('Delete this report?')) return;
    try {
      await api.delete(`/reports/${reportId}`);
      setMessage('Report deleted successfully.');
      if (editingId === reportId) resetForm();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete report');
    }
  };

  const title = useMemo(() => (editingId ? 'Edit Report' : 'Create Report'), [editingId]);

  return (
    <div>
      <h2>Reports</h2>
      <p className="page-intro">Christmas, Easter and Summer term reports with editable subject rows and PDF printing.</p>
      {message && <div className="success-box">{message}</div>}
      {error && <div className="error-box">{error}</div>}

      {canEdit && (
        <form onSubmit={handleSubmit} className="card form-grid">
          <div className="section-title-row">
            <h3>{title}</h3>
            {editingId ? <button type="button" className="secondary-btn" onClick={() => resetForm()}>Cancel Edit</button> : null}
          </div>
          <div className="compact-grid form-grid">
            <label>
              Student
              <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} disabled={!!editingId}>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>{student.fullName} - {student.className}</option>
                ))}
              </select>
            </label>
            <label>
              Term
              <select value={form.termId} onChange={(e) => setForm({ ...form, termId: e.target.value })} disabled={!!editingId}>
                {terms.map((term) => (
                  <option key={term.id} value={term.id}>{term.name}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Teacher Comment
            <textarea value={form.teacherComment} onChange={(e) => setForm({ ...form, teacherComment: e.target.value })} />
          </label>
          <label>
            Admin Comment
            <textarea value={form.adminComment} onChange={(e) => setForm({ ...form, adminComment: e.target.value })} />
          </label>

          <div>
            <div className="section-title-row">
              <h3>Subjects</h3>
              <button type="button" className="secondary-btn" onClick={addSubjectRow}>Add Subject</button>
            </div>
            {form.subjects.map((subject, index) => (
              <div className="subject-row advanced" key={index}>
                <input placeholder="Subject" value={subject.subjectName} onChange={(e) => updateSubject(index, 'subjectName', e.target.value)} />
                <input placeholder="Term Grade" type="number" value={subject.termGrade} onChange={(e) => updateSubject(index, 'termGrade', e.target.value)} />
                <input placeholder="Exam Grade" type="number" value={subject.examGrade} onChange={(e) => updateSubject(index, 'examGrade', e.target.value)} />
                <div className="readonly-cell">Final: {subject.termGrade && subject.examGrade ? Math.round((Number(subject.termGrade) + Number(subject.examGrade)) / 2) : '-'}</div>
                <button type="button" className="secondary-btn" onClick={() => removeSubjectRow(index)}>Remove</button>
              </div>
            ))}
          </div>

          <button type="submit">{editingId ? 'Update Report' : 'Save Report'}</button>
        </form>
      )}

      <div className="table-wrap card">
        <h3>Saved Reports</h3>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Class</th>
              <th>Term</th>
              <th>Academic Year</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report) => (
              <tr key={report.id}>
                <td>{report.fullName}</td>
                <td>{report.className}</td>
                <td>{report.termName}</td>
                <td>{report.academicYearLabel}</td>
                <td>{new Date(report.updatedAt || report.createdAt).toLocaleString()}</td>
                <td>
                  <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/reports/${report.id}/pdf`} target="_blank" rel="noreferrer">PDF</a>
                  {' | '}
                  <Link to={`/reports/${report.id}/preview`}>Preview</Link>
                  {canEdit ? (
                    <>
                      {' | '}
                      <button type="button" className="link-btn" onClick={() => startEdit(report.id)}>Edit</button>
                      {' | '}
                      <button type="button" className="link-btn danger-link" onClick={() => handleDelete(report.id)}>Delete</button>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
