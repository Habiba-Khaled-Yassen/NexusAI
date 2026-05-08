const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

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

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});