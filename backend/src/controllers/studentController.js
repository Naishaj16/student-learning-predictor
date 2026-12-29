const { pool } = require('../config/db');
const {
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
} = require('../models/studentModel');

const getProfile = async (req, res) => {
  try {
    const profile = await getOrCreateStudentProfile(req.user.id);
    if (!profile) {
      return res.status(404).json({ error: 'Student profile not found' });
    }
    return res.status(200).json({ profile });
  } catch (error) {
    console.error('Error fetching student profile:', error.message);
    return res.status(500).json({ error: 'Failed to load student profile' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { pool } = require('../config/db');
const { name, student_code, department, course, semester, academic_year, institution } =
      req.body || {};

    if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters' });
    }

    const profile = await updateStudentProfile(req.user.id, {
      name,
      student_code,
      department,
      course,
      semester,
      academic_year,
      institution,
    });

    return res.status(200).json({ profile });
  } catch (error) {
    console.error('Error updating student profile:', error.message);
    return res.status(500).json({ error: 'Failed to update student profile' });
  }
};

const getDashboard = async (req, res) => {
  try {
    const dashboard = await getStudentDashboard(req.user.id);
    return res.status(200).json(dashboard);
  } catch (error) {
    console.error('Error fetching student dashboard:', error.message);
    return res.status(500).json({ error: 'Failed to load student dashboard' });
  }
};

const getSubjects = async (req, res) => {
  try {
    const subjects = await getStudentSubjects(req.user.id);
    return res.status(200).json({ subjects });
  } catch (error) {
    console.error('Error fetching student subjects:', error.message);
    return res.status(500).json({ error: 'Failed to load subjects' });
  }
};

const addSubject = async (req, res) => {
  try {
    const { pool } = require('../config/db');
const { code, name, department, credits } = req.body || {};
    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'Subject code is required' });
    }
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Subject name is required' });
    }

    const subjects = await enrollStudentSubject(req.user.id, {
      code,
      name,
      department,
      credits,
    });

    return res.status(201).json({ subjects });
  } catch (error) {
    console.error('Error adding student subject:', error.message);
    return res.status(500).json({ error: 'Failed to add subject' });
  }
};

const getPerformance = async (req, res) => {
  try {
    const assessments = await getStudentAssessments(req.user.id);
    return res.status(200).json({ assessments });
  } catch (error) {
    console.error('Error fetching assessments:', error.message);
    return res.status(500).json({ error: 'Failed to load academic performance' });
  }
};

const getAttendance = async (req, res) => {
  try {
    const attendance = await getStudentAttendance(req.user.id);
    return res.status(200).json({ attendance });
  } catch (error) {
    console.error('Error fetching attendance:', error.message);
    return res.status(500).json({ error: 'Failed to load attendance' });
  }
};

const getStudyLogs = async (req, res) => {
  try {
    const studyLogs = await getStudentStudyLogs(req.user.id);
    return res.status(200).json({ studyLogs });
  } catch (error) {
    console.error('Error fetching study logs:', error.message);
    return res.status(500).json({ error: 'Failed to load study logs' });
  }
};

const createStudyLog = async (req, res) => {
  try {
    const { pool } = require('../config/db');
const { subjectId, hours, loggedAt } = req.body || {};
    if (!subjectId || !Number.isInteger(Number(subjectId))) {
      return res.status(400).json({ error: 'Valid subjectId is required' });
    }
    if (hours === undefined || Number(hours) <= 0 || Number(hours) > 24) {
      return res.status(400).json({ error: 'Hours must be between 0 and 24' });
    }

    const studyLogs = await addStudentStudyLog(req.user.id, { subjectId, hours, loggedAt });
    return res.status(201).json({ studyLogs });
  } catch (error) {
    console.error('Error creating study log:', error.message);
    return res.status(500).json({ error: 'Failed to log study hours' });
  }
};

const getProgress = async (req, res) => {
  try {
    const topics = await getStudentTopicProgress(req.user.id);
    return res.status(200).json({ topics });
  } catch (error) {
    console.error('Error fetching topic progress:', error.message);
    return res.status(500).json({ error: 'Failed to load learning progress' });
  }
};

const getPrediction = async (req, res) => {
  try {
    const dashboard = await getStudentDashboard(req.user.id);
    const { pool } = require('../config/db');
const { overallAverage, attendancePercentage, totalStudyHours } = dashboard.metrics;

    if (overallAverage === null) {
      return res.status(200).json({
        available: false,
        reason: 'No assessment records yet to generate a prediction.',
      });
    }

    const mlUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';
    const response = await fetch(`${mlUrl}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        avg_score: overallAverage,
        attendance_pct: attendancePercentage ?? 0,
        study_hours: totalStudyHours ?? 0,
        flagged_topics: dashboard.topicsNeedingAttention.length,
      }),
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'ML prediction service returned an error' });
    }

    const prediction = await response.json();
    return res.status(200).json({ available: true, ...prediction });
  } catch (error) {
    console.error('Error generating prediction:', error.message);
    return res.status(503).json({
      error: 'ML prediction service is currently unavailable. Start ml-service on port 8000.',
    });
  }
};

const getRecommendations = async (req, res) => {
  try {
    const [topics, assessments, attendance] = await Promise.all([
      getStudentTopicProgress(req.user.id),
      getStudentAssessments(req.user.id),
      getStudentAttendance(req.user.id),
    ]);

    const recommendations = [];

    // 1. Flagged or low-progress topics
    for (const topic of topics) {
      if (topic.needsAttention || topic.progressPercent < 60) {
        const isHigh = topic.progressPercent < 45;
        recommendations.push({
          id: `topic-${topic.id}`,
          title: `Strengthen ${topic.topicName}`,
          subjectCode: topic.subjectCode,
          subjectName: topic.subjectName,
          weaknessType: 'topic',
          priority: isHigh ? 'high' : 'medium',
          reason:
            topic.attentionReason ||
            `Topic progress is ${topic.progressPercent}%, below the 60% target.`,
          learningMaterials: [
            `Review core lecture notes and summary sheets for ${topic.topicName} (${topic.subjectCode}).`,
            `Watch a 15-minute concept walkthrough covering ${topic.topicName} fundamentals.`,
          ],
          practiceExercises: [
            `Complete 5–8 foundational practice problems on ${topic.topicName}.`,
            `Solve 2 timed mini-quiz sets focusing on ${topic.topicName} edge cases.`,
          ],
          revisionActivities: [
            `Create a 1-page formula/concept cheat sheet for ${topic.topicName}.`,
            `Schedule two 25-minute spaced-repetition review sessions this week.`,
          ],
        });
      }
    }

    // 2. Low-scoring assessments (< 65%)
    for (const item of assessments) {
      if (item.percentage < 65) {
        recommendations.push({
          id: `assessment-${item.id}`,
          title: `Improve ${item.title} (${item.assessmentType || 'exam'})`,
          subjectCode: item.subjectCode,
          subjectName: item.subjectName,
          weaknessType: 'assessment',
          priority: item.percentage < 50 ? 'high' : 'medium',
          reason: `Scored ${item.score}/${item.maxScore} (${item.percentage}%) on ${item.title}.`,
          learningMaterials: [
            `Re-read the ${item.subjectName} chapters tested in ${item.title}.`,
            `Review worked solutions for the question types missed in ${item.title}.`,
          ],
          practiceExercises: [
            `Re-attempt incorrect problems from ${item.title} without looking at solutions.`,
            `Complete a targeted 10-question drill on ${item.subjectCode} weak areas.`,
          ],
          revisionActivities: [
            `Log an error-analysis note listing why each mistake happened in ${item.title}.`,
            `Do a 20-minute active-recall self-test on ${item.subjectCode} before the next class.`,
          ],
        });
      }
    }

    // 3. Low-attendance subjects (< 75%)
    for (const att of attendance) {
      if (att.percentage < 75) {
        recommendations.push({
          id: `attendance-${att.id}`,
          title: `Catch up on ${att.subjectName} classes`,
          subjectCode: att.subjectCode,
          subjectName: att.subjectName,
          weaknessType: 'attendance',
          priority: att.percentage < 65 ? 'high' : 'medium',
          reason: `Attendance is ${att.percentage}% (${att.attendedClasses}/${att.totalClasses} classes), which may impact upcoming assessments.`,
          learningMaterials: [
            `Collect missed lecture slides and recordings for ${att.subjectCode}.`,
            `Read the textbook sections corresponding to the missed ${att.subjectName} sessions.`,
          ],
          practiceExercises: [
            `Work through the in-class examples from the missed ${att.subjectCode} lectures.`,
            `Complete any pending lab or tutorial sheets for ${att.subjectName}.`,
          ],
          revisionActivities: [
            `Summarize each missed ${att.subjectCode} lecture in 5 bullet points.`,
            `Attend office hours or peer study group to clarify missed ${att.subjectName} concepts.`,
          ],
        });
      }
    }

    return res.status(200).json({ recommendations });
  } catch (error) {
    console.error('Error generating recommendations:', error.message);
    return res.status(500).json({ error: 'Failed to load recommendations' });
  }
};

const getFeedback = async (req, res) => {
  try {
    const { pool } = require('../config/db');
const { rows } = await pool.query(
      `SELECT tf.id, tf.topic_name, tf.difficulty_level, tf.comment, tf.created_at,
              s.code AS subject_code, s.name AS subject_name
       FROM topic_feedback tf
       JOIN subjects s ON s.id = tf.subject_id
       WHERE tf.student_id = $1
       ORDER BY tf.created_at DESC, tf.id DESC`,
      [req.user.id]
    );
    return res.status(200).json({
      feedback: rows.map((r) => ({
        id: r.id,
        topicName: r.topic_name,
        difficultyLevel: r.difficulty_level,
        comment: r.comment,
        createdAt: r.created_at,
        subjectCode: r.subject_code,
        subjectName: r.subject_name,
      })),
    });
  } catch (error) {
    console.error('Error fetching feedback:', error.message);
    return res.status(500).json({ error: 'Failed to load feedback' });
  }
};

const createFeedback = async (req, res) => {
  try {
    const { pool } = require('../config/db');
const { subjectId, topicName, difficultyLevel, comment } = req.body || {};
    if (!subjectId || !topicName || !comment) {
      return res.status(400).json({ error: 'subjectId, topicName, and comment are required' });
    }
    const level = difficultyLevel === 'moderate' ? 'moderate' : 'high';
    await pool.query(
      `INSERT INTO topic_feedback (student_id, subject_id, topic_name, difficulty_level, comment)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, Number(subjectId), String(topicName).trim(), level, String(comment).trim()]
    );
    return getFeedback(req, res);
  } catch (error) {
    console.error('Error submitting feedback:', error.message);
    return res.status(500).json({ error: 'Failed to submit feedback' });
  }
};

const getStudentResources = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT lr.id, lr.title, lr.resource_type, lr.url, lr.description, lr.created_at,
              s.code AS subject_code, s.name AS subject_name
       FROM learning_resources lr
       JOIN subjects s ON s.id = lr.subject_id
       ORDER BY lr.created_at DESC, lr.id DESC`
    );
    return res.status(200).json({
      resources: rows.map((r) => ({
        id: r.id,
        subjectCode: r.subject_code,
        subjectName: r.subject_name,
        title: r.title,
        resourceType: r.resource_type,
        url: r.url,
        description: r.description,
        createdAt: r.created_at,
      })),
    });
  } catch (error) {
    console.error('Error loading student resources:', error.message);
    return res.status(500).json({ error: 'Failed to load learning resources' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getDashboard,
  getSubjects,
  addSubject,
  getPerformance,
  getAttendance,
  getStudyLogs,
  createStudyLog,
  getProgress,
  getPrediction,
  getRecommendations,
  getFeedback,
  createFeedback,
  getStudentResources,
};
