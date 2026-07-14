// src/modules/auth/auth.service.ts

import { AuthRepository } from '@/modules/auth/auth.repository.js';
import { hashPassword, comparePassword } from '@/utils/passwordHash.js';
import { generateAccessToken, generateRefreshToken } from '@/utils/token.js';
import jwtUtil from '@/utils/JWT.js';
import { config } from '@/config/config.js';
import { BadRequestError, BadTokenError } from '@/utils/CustomError.js';
import { type User } from '@/schema/user.js';

export const AuthService = {
  async register(name: string, email: string, password: string) {
    const existing = await AuthRepository.findByEmail(email);

    if (existing.length) {
      throw new BadRequestError('Email already exists');
    }

    const hashedPassword = await hashPassword(password);

    const [user] = await AuthRepository.createUser({
      name,
      email,
      password: hashedPassword,
    });

    const userWithoutSensitiveData = { ...user } as Partial<User>;
    delete userWithoutSensitiveData.id;
    delete userWithoutSensitiveData.password;
    delete userWithoutSensitiveData.createdAt;
    delete userWithoutSensitiveData.refreshToken;

    return {
      user: userWithoutSensitiveData,
    };
  },

  //  LOGIN
  async login(email: string, password: string) {
    const users = await AuthRepository.findByEmail(email);

    if (!users.length) {
      throw new BadRequestError('Invalid credentials');
    }

    const user = users[0];

    if (!user) throw new BadRequestError('User not found');

    const isValid = await comparePassword(password, user.password);

    if (!isValid) {
      throw new BadRequestError('Invalid credentials');
    }

    const accessToken = await generateAccessToken(String(user.id));
    const refreshToken = await generateRefreshToken(String(user.id));

    // store refresh token (IMPORTANT)
    await AuthRepository.updateRefreshToken(user.id, refreshToken);

    const userWithoutSensitiveData = { ...user } as Partial<User>;
    delete userWithoutSensitiveData.id;
    delete userWithoutSensitiveData.password;
    delete userWithoutSensitiveData.createdAt;
    delete userWithoutSensitiveData.refreshToken;

    

    return {
      user: userWithoutSensitiveData,
      accessToken,
      refreshToken,
    };
  },

  // 🔄 REFRESH TOKEN
  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new BadTokenError('Refresh token required');
    }
    // validate token
    const decoded = await jwtUtil.validate(refreshToken, config.auth.jwt.refreshSecret);

    //  check token type
    if (decoded.prm !== 'refresh') {
      throw new BadTokenError('Invalid token type');
    }

    const users = await AuthRepository.findById(Number(decoded.sub));

    if (!users.length) {
      throw new BadTokenError('User not found');
    }

    const user = users[0];
    if (!user) throw new BadTokenError('User not found');

    //  match stored token
    if (user.refreshToken !== refreshToken) {
      throw new BadTokenError('Invalid refresh token');
    }

    //  generate new tokens (rotation optional)
    const newAccessToken = await generateAccessToken(decoded.sub);

    // (optional but recommended: rotate refresh token)
    const newRefreshToken = await generateRefreshToken(decoded.sub);

    await AuthRepository.updateRefreshToken(user.id, newRefreshToken);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  },

  // LOGOUT
  async logout(userId: number) {
    // remove refresh token from DB
    await AuthRepository.updateRefreshToken(userId, '');

    return {
      message: 'Logged out successfully',
    };
  },
};
