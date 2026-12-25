const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/auth');

function sendUnauthorized(response) {
  return response.status(401).json({
    success: false,
    message: 'Authentication is required.',
  });
}

function authenticateToken(request, response, next) {
  const authorization = request.get('authorization');

  if (!authorization) {
    return sendUnauthorized(response);
  }

  const [scheme, token, ...extraParts] = authorization.trim().split(/\s+/);

  if (scheme.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
    return sendUnauthorized(response);
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());

    if (
      !payload ||
      typeof payload !== 'object' ||
      !Number.isSafeInteger(payload.id) ||
      payload.id < 1
    ) {
      return sendUnauthorized(response);
    }

    request.authenticatedUserId = payload.id;
    return next();
  } catch (error) {
    if (error.isConfigurationError) {
      return next(error);
    }

    return sendUnauthorized(response);
  }
}

module.exports = {
  authenticateToken,
};
