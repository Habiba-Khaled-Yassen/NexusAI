const Application = require('../models/Application');
const JobPost = require('../models/JobPost');
const hf = require('../services/hfService');

// GET /api/v1/applications/my — Job Seeker only
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user._id })
      .populate('job', 'title company type status');
    res.status(200).json({ success: true, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/v1/applications/:id/status — Recruiter only
exports.updateApplicationStatus = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate('job');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (!application.job) {
      return res.status(404).json({ success: false, message: 'Associated job no longer exists' });
    }

    if (application.job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised to update this application' });
    }

    const { status } = req.body;
    if (!['pending', 'shortlisted', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    application.status = status;
    await application.save();

    res.status(200).json({ success: true, application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/v1/applications — Admin only
exports.getAllApplications = async (req, res) => {
  try {
    const MAX_LIMIT = 100;
    const DEFAULT_LIMIT = 20;
    const rawPage = parseInt(req.query.page, 10);
    const rawLimit = parseInt(req.query.limit, 10);
    const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit = Number.isInteger(rawLimit) && rawLimit >= 1
      ? Math.min(rawLimit, MAX_LIMIT)
      : DEFAULT_LIMIT;

    const skip = (page - 1) * limit;
    const total = await Application.countDocuments();
    const applications = await Application.find()
      .populate('user', 'name email')
      .populate('job', 'title company')
      .skip(skip)
      .limit(limit);

    res.status(200).json({ success: true, total, page, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/v1/jobs/recommended — Job Seeker only
exports.getRecommendedJobs = async (req, res) => {
  try {
    const user = req.user;
    const jobs = await JobPost.find({ status: 'open' });

    // ✅ FIX: always include score field even when skills are empty
    if (!user.skills || user.skills.length === 0) {
      const jobsWithZeroScore = jobs.map(j => ({ ...j.toObject(), score: 0 }));
      return res.status(200).json({ success: true, jobs: jobsWithZeroScore });
    }

    const studentText = user.skills.join(', ');
    const jobTexts = jobs.map(j => `${j.title} ${j.requirements.join(' ')}`);

    let embeddings;
    try {
      embeddings = await hf.featureExtraction({
        model: 'sentence-transformers/all-MiniLM-L6-v2',
        inputs: [studentText, ...jobTexts],
      });
    } catch (err) {
      // ✅ FIX: always include score field even on HuggingFace failure
      console.error('HuggingFace error:', err);
      const jobsWithZeroScore = jobs.map(j => ({ ...j.toObject(), score: 0 }));
      return res.status(200).json({ success: true, jobs: jobsWithZeroScore });
    }

    function cosineSimilarity(vecA, vecB) {
      const dot = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
      const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
      const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
      return dot / (magA * magB);
    }

    const studentVec = embeddings[0];
    const scoredJobs = jobs.map((job, i) => ({
      ...job.toObject(),
      score: parseFloat(cosineSimilarity(studentVec, embeddings[i + 1]).toFixed(4)),
    }));

    scoredJobs.sort((a, b) => b.score - a.score);

    res.status(200).json({ success: true, jobs: scoredJobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/v1/jobs/:id/save — Job Seeker only
exports.toggleSaveJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    if (job.status !== 'open') {
      return res.status(400).json({ success: false, message: 'Cannot save a closed job' });
    }

    const user = req.user;
    user.savedJobs = user.savedJobs || [];

    const alreadySaved = user.savedJobs.some(id => id.equals(job._id));

    if (alreadySaved) {
      user.savedJobs = user.savedJobs.filter(id => !id.equals(job._id));
      await user.save();
      return res.status(200).json({ success: true, message: 'Job removed from saved', saved: false });
    } else {
      user.savedJobs.push(job._id);
      await user.save();
      return res.status(200).json({ success: true, message: 'Job saved', saved: true });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/v1/jobs/saved — Job Seeker only
exports.getSavedJobs = async (req, res) => {
  try {
    const user = req.user;
    await user.populate('savedJobs');
    res.status(200).json({ success: true, jobs: user.savedJobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};