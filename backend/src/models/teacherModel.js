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

  const warnings = [];
  for (const s of students) {
    const reasons = [];
    if (s.avgScore !== null && s.avgScore < 60) {
      reasons.push(`low average score (${s.avgScore}%)`);
    }
    if (s.attendancePct !== null && s.attendancePct < 75) {
      reasons.push(`low attendance (${s.attendancePct}%)`);
    }
    if (s.flaggedTopics >= 2) {
      reasons.push(`${s.flaggedTopics} flagged topics`);
    }
    if (reasons.length > 0) {
      warnings.push({
        studentId: s.id,
        studentName: s.name,
        studentEmail: s.email,
        severity: reasons.length >= 2 ? 'high' : 'medium',
        message: `${s.name} shows repeated signs of academic difficulty: ${reasons.join(', ')}.`,
      });
    }
  }

  const { rows: feedbackRows } = await pool.query(
    `SELECT tf.id, tf.topic_name, tf.difficulty_level, tf.comment, tf.created_at,
            u.name AS student_name, s.code AS subject_code, s.name AS subject_name
     FROM topic_feedback tf
     JOIN users u ON u.id = tf.student_id
     JOIN subjects s ON s.id = tf.subject_id
     ORDER BY tf.created_at DESC, tf.id DESC
     LIMIT 20`
  );

  const studentFeedback = feedbackRows.map((r) => ({
    id: r.id,
    studentName: r.student_name,
    subjectCode: r.subject_code,
    subjectName: r.subject_name,
    topicName: r.topic_name,
    difficultyLevel: r.difficulty_level,
    comment: r.comment,
    createdAt: r.created_at,
  }));

  return {
    metrics: {
      totalStudents: students.length,
      classAverage,
      studentsNeedingAttention,
    },
    students,
    warnings,
    studentFeedback,
  };
};

module.exports = {
  getTeacherDashboard,
};
