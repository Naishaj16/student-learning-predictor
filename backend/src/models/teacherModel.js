const { pool } = require('../config/db');

const getTeacherDashboard = async () => {
  const { rows: studentRows } = await pool.query(
    `SELECT u.id, u.name, u.email,
            ROUND(AVG((a.score / a.max_score) * 100), 1) AS avg_score,
            CASE
              WHEN SUM(ar.total_classes) > 0
              THEN ROUND((SUM(ar.attended_classes)::numeric / SUM(ar.total_classes)) * 100, 1)
              ELSE NULL
            END AS attendance_pct,
            COUNT(DISTINCT CASE WHEN tp.needs_attention THEN tp.id END) AS flagged_topics
     FROM users u
     LEFT JOIN assessments a ON a.student_id = u.id
     LEFT JOIN attendance_records ar ON ar.student_id = u.id
     LEFT JOIN topic_progress tp ON tp.student_id = u.id
     WHERE u.role = 'student'
     GROUP BY u.id, u.name, u.email
     ORDER BY u.name ASC`
  );

  const students = studentRows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    avgScore: row.avg_score !== null ? Number(row.avg_score) : null,
    attendancePct: row.attendance_pct !== null ? Number(row.attendance_pct) : null,
    flaggedTopics: Number(row.flagged_topics || 0),
  }));

  const scoredStudents = students.filter((s) => s.avgScore !== null);
  const classAverage =
    scoredStudents.length > 0
      ? Math.round(
          (scoredStudents.reduce((sum, s) => sum + s.avgScore, 0) / scoredStudents.length) * 10
        ) / 10
      : null;

  const studentsNeedingAttention = students.filter((s) => s.flaggedTopics > 0).length;

  return {
    metrics: {
      totalStudents: students.length,
      classAverage,
      studentsNeedingAttention,
    },
    students,
  };
};

module.exports = {
  getTeacherDashboard,
};
