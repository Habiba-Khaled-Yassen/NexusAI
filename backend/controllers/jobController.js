const JobPost = require('../models/JobPost');
const Application = require('../models/Application');
const User = require('../models/User');
const hf = require('../services/hfService');

// Helper: AI classify job category
const classifyJobCategory = async (description) => {
  try {
    const result = await hf.zeroShotClassification({
      model: 'facebook/bart-large-mnli',
      inputs: [description],
      parameters: {
        candidate_labels: ['Frontend', 'Backend', 'AI/ML', 'DevOps', 'Data Engineering', 'Other'],
      },
    });
    return result[0].labels[0];
  } catch (error) {
    console.error('AI classification failed:', error.message);
    return 'Other';
  }
};

// GET jobs — Public
const getAllJobs = async (req, res) => {
  try {
    const { keyword, location, type, status, page = 1, limit = 10 } = req.query;
    const query = {};

    if (keyword) query.title = { $regex: keyword, $options: 'i' };
    if (location) query.location = { $regex: location, $options: 'i' };
    if (type) query.type = type;
    if (status) query.status = status;

    const skip = (page - 1) * limit;
    const total = await JobPost.countDocuments(query);
    const jobs = await JobPost.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 });

    res.status(200).json({ success: true, total, page: Number(page), jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST jobs — Recruiter (approved)
const createJob = async (req, res) => {
  try {
    if (req.user.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Your account is pending approval. Wait for admin approval before posting jobs.',
      });
    }

    const { title, company, description, requirements, location, type, salary, totalSlots } = req.body;

    const category = await classifyJobCategory(description);

    const job = await JobPost.create({
      title,
      company,
      description,
      requirements,
      location,
      type,
      salary,
      totalSlots: totalSlots || 1,
      category,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET jobs/my-jobs — Recruiter
const getMyJobs = async (req, res) => {
  try {
    const jobs = await JobPost.find({ createdBy: req.user._id }).sort({ createdAt: -1 });

    const jobsWithCount = await Promise.all(
      jobs.map(async (job) => {
        const count = await Application.countDocuments({ job: job._id });
        return { ...job.toObject(), applicantCount: count };
      })
    );

    res.status(200).json({ success: true, jobs: jobsWithCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET jobs/:id — Public
const getJobById = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id).populate('createdBy', 'name email');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    res.status(200).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH jobs/:id — Recruiter (owner)
const updateJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised to edit this job' });
    }

    if (req.body.description && req.body.description !== job.description) {
      req.body.category = await classifyJobCategory(req.body.description);
    }

    const updatedJob = await JobPost.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, job: updatedJob });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE jobs/:id — Recruiter (owner) or Admin
const deleteJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (req.user.role !== 'admin' && job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised to delete this job' });
    }

    await job.deleteOne();
    res.status(200).json({ success: true, message: 'Job deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST jobs/:jobId/apply — Job Seeker
const applyToJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    const { coverLetter } = req.body;

    const application = await Application.create({
      user: req.user._id,
      job: req.params.jobId,
      coverLetter,
    });

    res.status(201).json({ success: true, application });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You have already applied to this job' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET jobs/:jobId/applicants — Recruiter (owner)
const getApplicants = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised to view applicants for this job' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('user', 'name email skills');

    res.status(200).json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST jobs/:id/cover-letter — Job Seeker (Bonus)
const generateCoverLetter = async (req, res, next) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const user = await User.findById(req.user._id);

    const prompt = `[INST] Write a professional cover letter for a ${job.title} position at ${job.company}. The applicant has these skills: ${user.skills?.join(', ') || 'various technical skills'}. Their background: ${user.bio || 'a motivated professional'}. The job requires: ${job.requirements?.join(', ')}. Write a concise cover letter in first person. [/INST]`;

    try {
      const result = await hf.textGeneration({
        model: 'mistralai/Mistral-7B-Instruct-v0.2',
        inputs: prompt,
        parameters: { max_new_tokens: 300, temperature: 0.7, return_full_text: false },
      });
      const coverLetter = result.generated_text?.trim() || '';
      return res.status(200).json({ success: true, coverLetter });
    } catch (hfError) {
      // Fallback template if AI fails
      const fallback = `Dear Hiring Manager,\n\nI am writing to express my interest in the ${job.title} position at ${job.company}. With my background in ${user.skills?.slice(0, 3).join(', ') || 'software development'}, I am confident in my ability to contribute effectively to your team.\n\n${user.bio || 'I am a motivated professional passionate about delivering high-quality work.'}\n\nThe opportunity to work on ${job.description?.slice(0, 100)}... aligns well with my career goals. I look forward to discussing how my skills can benefit ${job.company}.\n\nSincerely,\n${user.name}`;
      return res.status(200).json({ success: true, coverLetter: fallback });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllJobs,
  createJob,
  getMyJobs,
  getJobById,
  updateJob,
  deleteJob,
  applyToJob,
  getApplicants,
  generateCoverLetter,
};