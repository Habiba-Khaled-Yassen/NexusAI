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
  default: 'approved',
},
  createdAt: {
    type: Date,
    default: Date.now,
  },
  resetPasswordToken: {
  type: String,
  },
  resetPasswordExpire: {
  type: Date,
  },
  savedJobs: {
  type: [mongoose.Schema.Types.ObjectId],
  ref: 'JobPost',
  default: [],
},
otp: {
  type: String,
},
otpExpire: {
  type: Date,
},
});



const User = mongoose.model('User', userSchema);
module.exports = User;
