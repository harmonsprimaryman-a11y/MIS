import { pool } from '../config/db.js';

async function getActiveAcademicYearId() {
  const { rows } = await pool.query('SELECT id FROM academic_years WHERE is_active = TRUE ORDER BY id DESC LIMIT 1');
  if (!rows[0]) throw new Error('No active academic year configured');
  return rows[0].id;
}

async function ensureTeacherCanAccessStudent(teacherId, studentId) {
  const { rows } = await pool.query(
    `SELECT s.id
     FROM students s
     JOIN teacher_class_assignments tca ON tca.class_id = s.class_id
     JOIN academic_years ay ON ay.id = tca.academic_year_id AND ay.is_active = TRUE
     WHERE s.id = $1 AND tca.user_id = $2`,
    [studentId, teacherId]
  );
  if (!rows[0]) throw new Error('Teacher is not assigned to this student class for the active academic year');
}

export async function listAttendance(req, res) {
  let where = '';
  const params = [];

  if (req.user.role === 'Student' && req.user.studentId) {
    params.push(req.user.studentId);
    where = `WHERE s.id = $${params.length}`;
  } else if (req.user.role === 'Teacher') {
    params.push(req.user.id);
    where = `WHERE EXISTS (
      SELECT 1 FROM teacher_class_assignments tca
      JOIN academic_years ay ON ay.id = tca.academic_year_id AND ay.is_active = TRUE
      WHERE tca.user_id = $${params.length} AND tca.class_id = s.class_id
    )`;
  }

  const query = `
    SELECT ar.id, ar.attendance_date AS "attendanceDate", ar.status,
           s.full_name AS "fullName", c.name AS "className"
    FROM attendance_records ar
    JOIN students s ON s.id = ar.student_id
    JOIN classes c ON c.id = s.class_id
    ${where}
    ORDER BY ar.attendance_date DESC, ar.id DESC
  `;

  const { rows } = await pool.query(query, params);
  res.json(rows);
}

export async function createAttendance(req, res) {
  const { studentId, attendanceDate, status } = req.body;
  if (req.user.role === 'Teacher') {
    await ensureTeacherCanAccessStudent(req.user.id, Number(studentId));
  }

  const academicYearId = await getActiveAcademicYearId();
  const query = `
    INSERT INTO attendance_records (student_id, attendance_date, status, academic_year_id, created_by)
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (student_id, attendance_date)
    DO UPDATE SET status = EXCLUDED.status, created_by = EXCLUDED.created_by, academic_year_id = EXCLUDED.academic_year_id
    RETURNING id
  `;
  const { rows } = await pool.query(query, [studentId, attendanceDate, status, academicYearId, req.user.id]);
  res.status(201).json({ id: rows[0].id, message: 'Attendance saved' });
}
