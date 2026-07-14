// utils/token.ts
import jwtUtil, { JWTPayload } from '@/utils/JWT.js'; // your file
import { config } from '@/config/config.js';
import ms, { type StringValue } from 'ms';

const issuer = config.auth.jwt.issuer;
const audience = config.auth.jwt.audience;
const accessSecret = config.auth.jwt.accessSecret;
const refreshSecret = config.auth.jwt.refreshSecret;
const accessExpiration = config.auth.jwt.accessExpiration;
const refreshExpiration = config.auth.jwt.refreshExpiration;

const accessExpirationInSec = Math.floor(ms(accessExpiration as StringValue) / 1000);
const refreshExpirationInSec = Math.floor(ms(refreshExpiration as StringValue) / 1000);

export const generateAccessToken = async (userId: string) => {
  const payload = new JWTPayload(
    issuer,
    audience,
    userId,
    'access', // prm
    accessExpirationInSec
  );

  return jwtUtil.encode(payload, accessSecret);
};

export const generateRefreshToken = async (userId: string) => {
  const payload = new JWTPayload(issuer, audience,  userId,'refresh', refreshExpirationInSec);

  return jwtUtil.encode(payload, refreshSecret);
};
