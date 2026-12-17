const { pool } = require('../config/db');

const getStudentSubjects = async (userId) => {
  const { rows } = await pool.query(
    `SELECT s.id, s.code, s.name, s.department, s.credits, ss.enrolled_at
     FROM student_subjects ss
     JOIN subjects s ON s.id = ss.subject_id
     WHERE ss.student_id = $1
     ORDER BY s.name ASC`,
    [userId]
  );
  return rows;
};

const getOrCreateStudentProfile = async (userId) => {
  await pool.query(
    `INSERT INTO student_profiles (user_id)
     VALUES ($1)
     ON CONFLICT (user_id) DO NOTHING`,
    [userId]
  );

  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.email, u.role, u.account_status,
            sp.student_code, sp.department, sp.course, sp.semester,
            sp.academic_year, sp.institution, sp.updated_at
     FROM users u
     JOIN student_profiles sp ON sp.user_id = u.id
     WHERE u.id = $1`,
    [userId]
  );

  const profile = rows[0];
  if (!profile) {
    return null;
  }

  const subjects = await getStudentSubjects(userId);
  return { ...profile, subjects };
};

const updateStudentProfile = async (userId, payload) => {
  const {
    name,
    student_code,
    department,
    course,
    semester,
    academic_year,
    institution,
  } = payload;

  await pool.query(
    `INSERT INTO student_profiles (user_id)
     VALUES ($1)
     ON CONFLICT (user_id) DO NOTHING`,
    [userId]
  );

  if (typeof name === 'string' && name.trim().length > 0) {
    await pool.query(
      `UPDATE users SET name = $1, updated_at = NOW() WHERE id = $2`,
      [name.trim(), userId]
    );
  }

  await pool.query(
    `UPDATE student_profiles
     SET student_code = $1,
         department = $2,
         course = $3,
         semester = $4,
         academic_year = $5,
         institution = $6,
         updated_at = NOW()
     WHERE user_id = $7`,
    [
      student_code?.trim() || null,
      department?.trim() || null,
      course?.trim() || null,
      semester?.trim() || null,
      academic_year?.trim() || null,
      institution?.trim() || null,
      userId,
    ]
  );

  return getOrCreateStudentProfile(userId);
};

const enrollStudentSubject = async (userId, { code, name, department, credits }) => {
  const cleanCode = code.trim().toUpperCase();
  const cleanName = name.trim();
  const cleanDept = department?.trim() || null;
  const cleanCredits = Number.isInteger(Number(credits)) ? Number(credits) : 3;

  const { rows: subjectRows } = await pool.query(
    `INSERT INTO subjects (code, name, department, credits)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
     RETURNING id, code, name, department, credits`,
    [cleanCode, cleanName, cleanDept, cleanCredits]
  );

  const subject = subjectRows[0];

  await pool.query(
    `INSERT INTO student_subjects (student_id, subject_id)
     VALUES ($1, $2)
     ON CONFLICT (student_id, subject_id) DO NOTHING`,
    [userId, subject.id]
  );

  return getStudentSubjects(userId);
};

const getStudentDashboard = async (userId) => {
  const profile = await getOrCreateStudentProfile(userId);
  const subjects = profile?.subjects || [];

  const { rows: avgRows } = await pool.query(
    `SELECT ROUND(AVG((score / max_score) * 100), 1) AS overall_avg
     FROM assessments
     WHERE student_id = $1`,
    [userId]
  );

  const { rows: attRows } = await pool.query(
    `SELECT SUM(attended_classes) AS attended, SUM(total_classes) AS total
     FROM attendance_records
     WHERE student_id = $1`,
    [userId]
  );

  const { rows: studyRows } = await pool.query(
    `SELECT COALESCE(SUM(hours), 0) AS total_hours, COUNT(*) AS log_count
     FROM study_logs
     WHERE student_id = $1`,
    [userId]
  );

  const { rows: subjectPerfRows } = await pool.query(
    `SELECT s.name AS subject,
            ROUND(AVG((a.score / a.max_score) * 100), 1) AS score
     FROM assessments a
     JOIN subjects s ON s.id = a.subject_id
     WHERE a.student_id = $1
     GROUP BY s.id, s.name
     ORDER BY s.name ASC`,
    [userId]
  );

  const { rows: recentRows } = await pool.query(
    `SELECT a.id, a.title, s.name AS subject,
            ROUND((a.score / a.max_score) * 100, 1) AS score,
            a.assessed_at AS date
     FROM assessments a
     JOIN subjects s ON s.id = a.subject_id
     WHERE a.student_id = $1
     ORDER BY a.assessed_at DESC, a.id DESC
     LIMIT 5`,
    [userId]
  );

  const { rows: topicRows } = await pool.query(
    `SELECT tp.topic_name AS topic, tp.progress_percent AS progress,
            tp.needs_attention, tp.attention_reason, s.name AS subject
     FROM topic_progress tp
     JOIN subjects s ON s.id = tp.subject_id
     WHERE tp.student_id = $1
     ORDER BY tp.id ASC`,
    [userId]
  );

  const overallAverage =
    avgRows[0]?.overall_avg !== null ? Number(avgRows[0].overall_avg) : null;

  const attended = Number(attRows[0]?.attended || 0);
  const totalClasses = Number(attRows[0]?.total || 0);
  const attendancePercentage =
    totalClasses > 0 ? Math.round((attended / totalClasses) * 1000) / 10 : null;

  const hasStudyLogs = Number(studyRows[0]?.log_count || 0) > 0;
  const totalStudyHours = hasStudyLogs ? Number(studyRows[0].total_hours) : null;

  const completedTopics = topicRows.filter((t) => Number(t.progress) >= 100).length;

  return {
    profile,
    metrics: {
      overallAverage,
      attendancePercentage,
      totalStudyHours,
      completedTopics,
      enrolledSubjectsCount: subjects.length,
    },
    subjectPerformance: subjectPerfRows.map((r) => ({
      subject: r.subject,
      score: Number(r.score),
    })),
    recentAssessments: recentRows.map((r) => ({
      id: r.id,
      title: r.title,
      subject: r.subject,
      score: Number(r.score),
      date: r.date,
    })),
    learningProgress: topicRows.map((r) => ({
      topic: r.topic,
      progress: Number(r.progress),
    })),
    topicsNeedingAttention: topicRows
      .filter((r) => r.needs_attention)
      .map((r) => ({
        topic: r.topic,
        subject: r.subject,
        reason: r.attention_reason || 'Needs additional review',
      })),
  };
};



const getStudentAssessments = async (userId) => {
  const { rows } = await pool.query(
    `SELECT a.id, a.title, a.assessment_type, a.score, a.max_score, a.assessed_at,
            s.code AS subject_code, s.name AS subject_name
     FROM assessments a
     JOIN subjects s ON s.id = a.subject_id
     WHERE a.student_id = $1
     ORDER BY a.assessed_at DESC, a.id DESC`,
    [userId]
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    assessmentType: r.assessment_type || 'exam',
    score: Number(r.score),
    maxScore: Number(r.max_score),
    percentage: Math.round((Number(r.score) / Number(r.max_score)) * 1000) / 10,
    assessedAt: r.assessed_at,
    subjectCode: r.subject_code,
    subjectName: r.subject_name,
  }));
};

const getStudentAttendance = async (userId) => {
  const { rows } = await pool.query(
    `SELECT ar.id, ar.attended_classes, ar.total_classes,
            s.code AS subject_code, s.name AS subject_name
     FROM attendance_records ar
     JOIN subjects s ON s.id = ar.subject_id
     WHERE ar.student_id = $1
     ORDER BY s.name ASC`,
    [userId]
  );
  return rows.map((r) => ({
    id: r.id,
    subjectCode: r.subject_code,
    subjectName: r.subject_name,
    attendedClasses: Number(r.attended_classes),
    totalClasses: Number(r.total_classes),
    percentage:
      Number(r.total_classes) > 0
        ? Math.round((Number(r.attended_classes) / Number(r.total_classes)) * 1000) / 10
        : 0,
  }));
};

const getStudentStudyLogs = async (userId) => {
  const { rows } = await pool.query(
    `SELECT sl.id, sl.hours, sl.logged_at,
            s.id AS subject_id, s.code AS subject_code, s.name AS subject_name
     FROM study_logs sl
     JOIN subjects s ON s.id = sl.subject_id
     WHERE sl.student_id = $1
     ORDER BY sl.logged_at DESC, sl.id DESC`,
    [userId]
  );
  return rows.map((r) => ({
    id: r.id,
    hours: Number(r.hours),
    loggedAt: r.logged_at,
    subjectId: r.subject_id,
    subjectCode: r.subject_code,
    subjectName: r.subject_name,
  }));
};

const addStudentStudyLog = async (userId, { subjectId, hours, loggedAt }) => {
  await pool.query(
    `INSERT INTO study_logs (student_id, subject_id, hours, logged_at)
     VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE))`,
    [userId, Number(subjectId), Number(hours), loggedAt || null]
  );
  return getStudentStudyLogs(userId);
};

const getStudentTopicProgress = async (userId) => {
  const { rows } = await pool.query(
    `SELECT tp.id, tp.topic_name, tp.progress_percent, tp.needs_attention, tp.attention_reason,
            s.code AS subject_code, s.name AS subject_name
     FROM topic_progress tp
     JOIN subjects s ON s.id = tp.subject_id
     WHERE tp.student_id = $1
     ORDER BY tp.needs_attention DESC, tp.progress_percent ASC`,
    [userId]
  );
  return rows.map((r) => ({
    id: r.id,
    topicName: r.topic_name,
    progressPercent: Number(r.progress_percent),
    needsAttention: Boolean(r.needs_attention),
    attentionReason: r.attention_reason,
    subjectCode: r.subject_code,
    subjectName: r.subject_name,
  }));
};

module.exports = {
  getOrCreateStudentProfile,
  updateStudentProfile,
  getStudentSubjects,
  enrollStudentSubject,
  getStudentDashboard,
  getStudentAssessments,
  getStudentAttendance,
  getStudentStudyLogs,
  addStudentStudyLog,
  getStudentTopicProgress,
};
