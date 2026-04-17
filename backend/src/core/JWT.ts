import jwt, { type SignOptions } from 'jsonwebtoken';
import { BadRequestError, BadTokenError, InternalServerError } from './CustomError.js';
import { logger } from './logger.js';

export class JWTPayload {
  aud: string;
  sub: string;
  iss: string;
  iat: number;
  exp: number;
  prm: string;

  constructor(issuer: string, audience: string, subject: string, param: string, validity: number) {
    this.iss = issuer;
    this.aud = audience;
    this.sub = subject;
    this.prm = param;
    this.iat = Math.floor(Date.now() / 1000);
    this.exp = this.iat + validity;
  }
}

function encode(payload: JWTPayload, secret: string): Promise<string> {
  if (!secret) throw new InternalServerError('Token generation failed');
  const options: SignOptions = {
    algorithm: 'HS256',
  };
  try {
    return new Promise((res, rej) => {
      jwt.sign({ ...payload }, secret, options, (err, token) => {
        if (err) return rej(new InternalServerError('Token generation failed'));
        res(token as string);
      });
    });
  } catch (error) {
    logger.error('Token generation error', { error });
    throw new InternalServerError('Token generation failed');
  }
}

async function decode(token: string): Promise<JWTPayload> {
  const decoded = jwt.decode(token) as JWTPayload;
  if (!decoded) throw new BadTokenError();
  return decoded;
}

async function validate(token: string, secret: string): Promise<JWTPayload> {
  if (!token) throw new InternalServerError('Token generation failed');
  try {
    return new Promise((resolve, reject) => {
      jwt.verify(token, secret, (err, decoded) => {
        if (err) {
          if (err?.name === 'TokenExpiredError') {
            return reject(new BadTokenError('Token Expired'));
          }
          return reject(new BadRequestError());
        }
        resolve(decoded as JWTPayload);
      });
    });
  } catch (error) {
    logger.error('Token validation error', { error });
    throw new InternalServerError('Token validation failed');
  }
}

export default {
  encode,
  decode,
  validate,
};
