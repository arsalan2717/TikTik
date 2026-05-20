require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { signup, login, authenticateToken } = require('./auth');
const { connectDB, Entry } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Auth Routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await signup(email, password);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await login(email, password);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Entry Routes
app.get('/api/entries', authenticateToken, async (req, res) => {
  try {
    // Return toJSON virtuals (id) if mapped properly by mongoose
    const entries = await Entry.find({ user_id: req.user.id }).sort({ start_date: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/entries', authenticateToken, async (req, res) => {
  try {
    const { description, duration, start_date } = req.body;
    const entry = new Entry({ user_id: req.user.id, description, duration, start_date });
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/entries/:id', authenticateToken, async (req, res) => {
  try {
    await Entry.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    res.sendStatus(204);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/entries/:id', authenticateToken, async (req, res) => {
  try {
    const { description, duration, start_date } = req.body;
    await Entry.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.id },
      { description, duration, start_date }
    );
    res.sendStatus(200);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
