import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

// Payload chỉ gồm id và role, không nhét email hay mật khẩu vào token
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  bio: user.bio,
  role: user.role,
  status: user.status,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      throw new AppError('Vui lòng nhập tên, email và mật khẩu', 400);
    }
    if (password.length < 6) {
      throw new AppError('Mật khẩu tối thiểu 6 ký tự', 400);
    }

    const passwordHash = await User.hashPassword(password);
    // Email trùng -> Mongo ném lỗi 11000 -> errorHandler đổi thành 409
    const user = await User.create({ name, email, passwordHash });

    res.status(201).json({ token: signToken(user), user: toPublicUser(user) });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new AppError('Vui lòng nhập email và mật khẩu', 400);
    }

    // passwordHash có select:false nên phải chọn thêm tường minh
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    const ok = user && (await user.comparePassword(password));

    // Cùng một thông báo cho "sai email" và "sai mật khẩu"
    if (!ok) throw new AppError('Email hoặc mật khẩu không đúng', 401);

    if (user.status === 'locked') {
      throw new AppError('Tài khoản đã bị khóa', 403);
    }

    res.json({ token: signToken(user), user: toPublicUser(user) });
  } catch (err) {
    next(err);
  }
};

export const me = (req, res) => {
  res.json({ user: toPublicUser(req.user) });
};