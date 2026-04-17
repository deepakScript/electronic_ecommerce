// utils/token.ts
import jwtUtil, { JWTPayload } from '@/core/JWT.js'; // your file
import { config } from '@/config/config.js';

const issuer = config.auth.jwt.issuer;
const audience = config.auth.jwt.audience;
const accessSecret = config.auth.jwt.accessSecret;
const refreshSecret = config.auth.jwt.refreshSecret;
const accessExpiration = Number(config.auth.jwt.accessExpiration);
const refreshExpiration = Number(config.auth.jwt.refreshExpiration);

export const generateAccessToken = async (userId: string) => {
  const payload = new JWTPayload(
    issuer,
    audience,
    userId,
    'access', // prm
    accessExpiration
  );

  return jwtUtil.encode(payload, accessSecret);
};

export const generateRefreshToken = async (userId: string) => {
  const payload = new JWTPayload(issuer, audience, userId, 'refresh', refreshExpiration);

  return jwtUtil.encode(payload, refreshSecret);
};
