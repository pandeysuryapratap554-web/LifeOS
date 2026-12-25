function getJwtSecret() {
  const jwtSecret = process.env.JWT_SECRET;

  if (typeof jwtSecret !== 'string' || !jwtSecret.trim()) {
    const error = new Error('JWT_SECRET is not configured.');
    error.statusCode = 500;
    error.isConfigurationError = true;
    throw error;
  }

  return jwtSecret;
}

module.exports = {
  getJwtSecret,
};
