const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const rateLimit = require('express-rate-limit');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Rate limiting — max 10 requests per 15 minutes on auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many requests, please try again later.' }
});

app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/register', authLimiter);
app.use('/api/v1/auth/forgot-password', authLimiter);

// Routes
const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const jobSeekerRoutes = require('./routes/jobSeekerRoutes');
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/applications', applicationRoutes);
app.use('/api/v1/jobs', jobSeekerRoutes);

const userRoutes = require('./routes/userRoutes');
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/admin', userRoutes);

const profileRoutes = require('./routes/profileRoutes');
app.use('/api/v1/profile', profileRoutes);


const jobRoutes = require('./routes/jobRoutes');
app.use('/api/v1/jobs', jobRoutes);

app.get('/', (req, res) => {
  res.send('GIU Nexus API is running...');
});

const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});