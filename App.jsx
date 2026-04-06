import { useEffect, useState } from 'react';
import api from '../services/api';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data));
  }, []);

  if (!stats) return <p>Loading dashboard...</p>;

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="card-grid">
        <article className="card"><h3>Total Students</h3><p>{stats.totalStudents}</p></article>
        <article className="card"><h3>Total Classes</h3><p>{stats.totalClasses}</p></article>
        <article className="card"><h3>Attendance Records</h3><p>{stats.totalAttendanceRecords}</p></article>
        <article className="card"><h3>Reports Created</h3><p>{stats.totalReports}</p></article>
      </div>
      <article className="card">
        <h3>School Structure</h3>
        <p>Infant Department: Infant 1, Infant 2</p>
        <p>Primary Department: Grade 1 to Grade 6</p>
        <p>Terms: Christmas Term, Easter Term, Summer Term</p>
      </article>
    </div>
  );
}
