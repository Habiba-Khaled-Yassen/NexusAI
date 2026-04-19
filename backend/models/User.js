const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  profilePicture: {
    type: String, // URL
  },
  bio: {
    type: String,
  },
  skills: {
    type: [String], // filled later by AI
    default: [],
  },
  role: {
    type: String,
    enum: ['jobSeeker', 'recruiter', 'admin'],
    default: 'jobSeeker',
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.pre('save', function(next) {
  if (this.role !== 'recruiter') {
    this.status = undefined;
  }
  next();
});

const User = mongoose.model('User', userSchema);
module.exports = User;
