const User = require('../models/User');
const hf = require('../services/hfService');
const bcrypt = require('bcryptjs');

// GET /api/v1/profile
// Returns the logged-in user's profile
// req.user is already available because protect middleware ran before this
const getProfile = async (req, res) => {
  try {
    res.status(200).json({ success: true, user: req.user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/v1/profile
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

// PATCH /api/v1/profile/change-password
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

// POST /api/v1/profile/extract-skills
// Reads the user's bio, sends it to HuggingFace NER model to detect skills,
// saves the extracted skills back to the user's profile
const extractSkills = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // can't extract skills if bio is empty
    if (!user.bio || user.bio.trim() === '') {
      return res.status(400).json({ success: false, message: 'Bio is empty. Update your profile first.' });
    }

    // send bio text to HuggingFace NER model
    const result = await hf.tokenClassification({
      model: 'dslim/bert-base-NER',
      inputs: user.bio,
      parameters: { aggregation_strategy: 'simple' }
    });

    // filter for MISC (technologies) and ORG (organisations)
    // remove ##tokens (broken word pieces) and single characters
    // ...new Set() removes any duplicates
    const cleanSkills = [
      ...new Set(
        result
          .filter(entity => ['MISC', 'ORG'].includes(entity.entity_group))
          .map(entity => entity.word)
          .filter(word => !word.startsWith('##') && word.length > 1)
      )
    ];

    // save extracted skills to user profile
    user.skills = cleanSkills;
    await user.save();

    res.status(200).json({ success: true, skills: cleanSkills, extracted: cleanSkills });

  } catch (error) {
    // graceful failure — if HuggingFace is down, return existing skills unchanged
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, skills: user.skills, extracted: user.skills });
  }
};

module.exports = { getProfile, updateProfile, changePassword, extractSkills };