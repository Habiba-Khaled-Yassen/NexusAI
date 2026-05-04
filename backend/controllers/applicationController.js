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

    // Check recruiter owns the job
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
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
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

    if (!user.skills || user.skills.length === 0) {
      return res.status(200).json({ success: true, jobs });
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
      console.error('HuggingFace error:', err);
      return res.status(200).json({ success: true, jobs });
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
      score: cosineSimilarity(studentVec, embeddings[i + 1]),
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
    const alreadySaved = user.savedJobs && user.savedJobs.includes(job._id.toString());

    if (alreadySaved) {
      user.savedJobs = user.savedJobs.filter(id => id.toString() !== job._id.toString());
      await user.save();
      return res.status(200).json({ success: true, message: 'Job removed from saved', saved: false });
    } else {
      user.savedJobs = user.savedJobs || [];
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