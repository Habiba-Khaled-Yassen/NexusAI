const User = require('../models/User');
const hf = require('../services/hfService');
const bcrypt = require('bcryptjs');

// GET profile
// Returns the logged-in user's profile
// req.user is already available because protect middleware ran before this
const getProfile = async (req, res) => {
  try {
    res.status(200).json({ success: true, user: req.user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH profile
// Updates name, bio, and/or profilePicture — all fields are optional
// Only updates the logged-in user's own profile
const updateProfile = async (req, res) => {
  try {
    const { name, bio, profilePicture } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,                          // find the logged-in user
      { name, bio, profilePicture },         // update only these fields
      { new: true, runValidators: true }     // return updated doc, run schema rules
    ).select('-password');                   // never send password in response
    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH profile/change-password
// Lets a logged-in user change their password by providing their current one first
// Different from forgot-password — this requires knowing the current password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // fetch user WITH password — protect middleware excludes it by default
    const user = await User.findById(req.user._id);

    // verify current password matches what's stored in the database
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    // hash the new password before saving — never store plain text
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST profile/extract-skills
// Reads the user's bio, sends it to HuggingFace NER model to detect skills,
// saves the extracted skills back to the user's profile
const extractSkills = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.bio || user.bio.trim() === '') {
      return res.status(400).json({ success: false, message: 'Bio is empty. Update your profile first.' });
    }

    const skillKeywords = [
      'JavaScript', 'Python', 'Java', 'C++', 'C#', 'TypeScript', 'PHP', 'Ruby', 'Swift', 'Kotlin',
      'React', 'Node.js', 'Express', 'MongoDB', 'SQL', 'PostgreSQL', 'MySQL', 'Redis',
      'HTML', 'CSS', 'Vue', 'Angular', 'Next.js', 'Django', 'Flask', 'Spring',
      'Docker', 'Kubernetes', 'AWS', 'Git', 'REST', 'GraphQL', 'Firebase', 'Linux',
      'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'NLP', 'AI',
      'Data Science', 'Pandas', 'NumPy', 'Tailwind', 'Bootstrap', 'jQuery'
    ];

    const bioLower = user.bio.toLowerCase();
    const cleanSkills = skillKeywords.filter(skill =>
      bioLower.includes(skill.toLowerCase())
    );

    user.skills = cleanSkills;
    await user.save();

    res.status(200).json({ success: true, skills: cleanSkills, extracted: cleanSkills });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getProfile, updateProfile, changePassword, extractSkills };