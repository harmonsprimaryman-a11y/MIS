import { pool } from '../config/db.js';

export async function getStats(req, res) {
  const [students, classes, attendance, reports] = await Promise.all([
    pool.query('SELECT COUNT(*)::int AS count FROM students'),
    pool.query('SELECT COUNT(*)::int AS count FROM classes'),
    pool.query('SELECT COUNT(*)::int AS count FROM attendance_records'),
    pool.query('SELECT COUNT(*)::int AS count FROM reports')
  ]);

  res.json({
    totalStudents: students.rows[0].count,
    totalClasses: classes.rows[0].count,
    totalAttendanceRecords: attendance.rows[0].count,
    totalReports: reports.rows[0].count
  });
}
