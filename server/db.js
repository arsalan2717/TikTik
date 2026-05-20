const mongoose = require('mongoose');

// Connect to MongoDB
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      console.warn("WARNING: MONGODB_URI environment variable is missing. Database connection will fail.");
    }
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
};

// User Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});
const User = mongoose.model('User', userSchema);

// Entry Schema
const entrySchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, default: '(no description)' },
  duration: { type: Number, required: true }, // in seconds
  start_date: { type: String, required: true }, // ISO string
});

// Virtual for 'id' to map _id to id for frontend compatibility
entrySchema.virtual('id').get(function () {
  return this._id.toHexString();
});
entrySchema.set('toJSON', { virtuals: true });
userSchema.virtual('id').get(function () {
  return this._id.toHexString();
});
userSchema.set('toJSON', { virtuals: true });

const Entry = mongoose.model('Entry', entrySchema);

module.exports = { connectDB, User, Entry };
