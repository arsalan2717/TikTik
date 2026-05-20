const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('./db');

const SECRET = process.env.JWT_SECRET || 'clockify-secret-key';

const signup = async (email, password) => {
  const hash = bcrypt.hashSync(password, 10);
  const user = new User({ email, password: hash });
  await user.save();
  return { id: user.id, email: user.email };
};

const login = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user || !bcrypt.compareSync(password, user.password)) {
    throw new Error('Invalid email or password');
  }
  const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: '1d' });
  return { token, user: { id: user.id, email: user.email } };
};

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

module.exports = { signup, login, authenticateToken };
