const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/auth');
const { getDatabasePool } = require('../config/db');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_SALT_ROUNDS = 12;

function validationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function normalizeRegistrationInput(body) {
  const { name, email, password } = body || {};

  if (typeof name !== 'string' || !name.trim()) {
    throw validationError('Name is required.');
  }

  if (typeof email !== 'string' || !email.trim()) {
    throw validationError('Email is required.');
  }

  if (typeof password !== 'string' || !password) {
    throw validationError('Password is required.');
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedName.length > 100) {
    throw validationError('Name must be 100 characters or fewer.');
  }

  if (normalizedEmail.length > 255 || !EMAIL_PATTERN.test(normalizedEmail)) {
    throw validationError('Email must be a valid email address.');
  }

  if (password.length < 8) {
    throw validationError('Password must be at least 8 characters long.');
  }

  return {
    name: normalizedName,
    email: normalizedEmail,
    password,
  };
}

function normalizeLoginInput(body) {
  const { email, password } = body || {};

  if (typeof email !== 'string' || !email.trim()) {
    throw validationError('Email is required.');
  }

  if (typeof password !== 'string' || !password) {
    throw validationError('Password is required.');
  }

  return {
    email: email.trim().toLowerCase(),
    password,
  };
}

function sendInvalidCredentials(response) {
  return response.status(401).json({
    success: false,
    message: 'Invalid email or password.',
  });
}

async function registerUser(request, response, next) {
  try {
    const { name, email, password } = normalizeRegistrationInput(request.body);
    const databasePool = getDatabasePool();
    const [existingUsers] = await databasePool.execute(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    if (existingUsers.length > 0) {
      return response.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
    const [result] = await databasePool.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );

    return response.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: {
        id: result.insertId,
        name,
        email,
      },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return response.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    return next(error);
  }
}

async function loginUser(request, response, next) {
  try {
    const { email, password } = normalizeLoginInput(request.body);
    const databasePool = getDatabasePool();
    const [users] = await databasePool.execute(
      'SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    const user = users[0];

    if (!user) {
      return sendInvalidCredentials(response);
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return sendInvalidCredentials(response);
    }

    const token = jwt.sign({ id: user.id }, getJwtSecret(), {
      expiresIn: '1h',
    });

    return response.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getCurrentUser(request, response, next) {
  try {
    const databasePool = getDatabasePool();
    const [users] = await databasePool.execute(
      'SELECT id, name, email FROM users WHERE id = ? LIMIT 1',
      [request.authenticatedUserId]
    );
    const user = users[0];

    if (!user) {
      return response.status(401).json({
        success: false,
        message: 'Authentication is required.',
      });
    }

    return response.status(200).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
};
