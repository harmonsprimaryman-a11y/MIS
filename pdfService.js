import { pool } from '../config/db.js';

async function getActiveAcademicYearId(client = pool) {
  const { rows } = await client.query('SELECT id, label FROM academic_years WHERE is_active = TRUE ORDER BY id DESC LIMIT 1');
  if (!rows[0]) throw new Error('No active academic year configured');
  return rows[0];
}

export async function listStudents(req, res) {
  const params = [];
  let where = '';

  if (req.user.role === 'Student' && req.user.studentId) {
    params.push(req.user.studentId);
    where = 'WHERE s.id = $1';
  } else if (req.user.role === 'Teacher') {
    params.push(req.user.id);
    where = `
      WHERE EXISTS (
        SELECT 1
        FROM teacher_class_assignments tca
        JOIN academic_years ay ON ay.id = tca.academic_year_id AND ay.is_active = TRUE
        WHERE tca.user_id = $1 AND tca.class_id = s.class_id
      )
    `;
  }

  const query = `
    SELECT s.id, s.student_code AS "studentCode", s.full_name AS "fullName",
           s.class_id AS "classId", c.name AS "className", d.name AS "departmentName",
           c.sort_order AS "classSortOrder"
    FROM students s
    JOIN classes c ON c.id = s.class_id
    JOIN departments d ON d.id = c.department_id
    ${where}
    ORDER BY c.sort_order, s.full_name
  `;

  const { rows } = await pool.query(query, params);
  res.json(rows);
}

export async function listClasses(_req, res) {
  const { rows } = await pool.query(`
    SELECT c.id, c.name, c.sort_order AS "sortOrder", d.name AS "departmentName"
    FROM classes c
    JOIN departments d ON d.id = c.department_id
    ORDER BY c.sort_order
  `);
  res.json(rows);
}

export async function listPromotionHistory(req, res) {
  if (req.user.role !== 'Admin') return res.status(403).json({ message: 'Access denied' });

  const { rows } = await pool.query(`
    SELECT sp.id,
           s.full_name AS "studentName",
           fc.name AS "fromClassName",
           tc.name AS "toClassName",
           ay.label AS "academicYearLabel",
           sp.promoted_at AS "promotedAt",
           sp.notes
    FROM student_promotions sp
    JOIN students s ON s.id = sp.student_id
    JOIN classes fc ON fc.id = sp.from_class_id
    JOIN classes tc ON tc.id = sp.to_class_id
    JOIN academic_years ay ON ay.id = sp.promotion_year_id
    ORDER BY sp.promoted_at DESC, s.full_name
  `);
  res.json(rows);
}

export async function listAcademicYears(_req, res) {
  const { rows } = await pool.query('SELECT id, label, is_active AS "isActive" FROM academic_years ORDER BY id');
  res.json(rows);
}

export async function promoteStudentsByYear(req, res) {
  if (req.user.role !== 'Admin') return res.status(403).json({ message: 'Access denied' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const activeYear = await getActiveAcademicYearId(client);
    const nextYearId = Number(req.body.nextAcademicYearId);
    if (!nextYearId) throw new Error('Next academic year is required');
    if (nextYearId === activeYear.id) throw new Error('Next academic year must be different from active year');

    const nextYearCheck = await client.query('SELECT id, label FROM academic_years WHERE id = $1', [nextYearId]);
    if (!nextYearCheck.rows[0]) throw new Error('Selected next academic year was not found');

    const studentsResult = await client.query(`
      SELECT s.id, s.class_id AS "classId", c.sort_order AS "sortOrder", c.name AS "className"
      FROM students s
      JOIN classes c ON c.id = s.class_id
      WHERE s.is_active = TRUE
      ORDER BY c.sort_order, s.full_name
    `);

    let promotedCount = 0;
    let graduatedCount = 0;

    for (const student of studentsResult.rows) {
      const nextClass = await client.query(
        'SELECT id, name FROM classes WHERE sort_order = $1 LIMIT 1',
        [student.sortOrder + 1]
      );

      if (nextClass.rows[0]) {
        const targetClass = nextClass.rows[0];
        await client.query('UPDATE students SET class_id = $1 WHERE id = $2', [targetClass.id, student.id]);
        await client.query(
          `INSERT INTO student_promotions (student_id, from_class_id, to_class_id, promotion_year_id, promoted_by, notes)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [student.id, student.classId, targetClass.id, nextYearId, req.user.id, `Promoted from ${student.className} to ${targetClass.name}`]
        );
        promotedCount += 1;
      } else {
        graduatedCount += 1;
      }
    }

    await client.query('UPDATE academic_years SET is_active = FALSE WHERE id = $1', [activeYear.id]);
    await client.query('UPDATE academic_years SET is_active = TRUE WHERE id = $1', [nextYearId]);
    await client.query(
      'INSERT INTO teacher_class_assignments (user_id, class_id, academic_year_id) SELECT user_id, class_id, $1 FROM teacher_class_assignments WHERE academic_year_id = $2 ON CONFLICT DO NOTHING',
      [nextYearId, activeYear.id]
    );

    await client.query('COMMIT');
    res.json({
      message: 'Students promoted to the next academic year',
      fromAcademicYear: activeYear.label,
      toAcademicYear: nextYearCheck.rows[0].label,
      promotedCount,
      graduatedCount
    });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ message: error.message });
  } finally {
    client.release();
  }
}
