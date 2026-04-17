// src/modules/auth/auth.repository.ts

import { db } from '@/config/dbconnection.js';
import { users } from '@/schema/user.js';
import { eq } from 'drizzle-orm';

export const AuthRepository = {
  // 🔍 Find user by email
  async findByEmail(email: string) {
    return db.select().from(users).where(eq(users.email, email)).limit(1);
  },

  // 🔍 Find user by ID
  async findById(id: number) {
    return db.select().from(users).where(eq(users.id, id)).limit(1);
  },

  // ➕ Create new user
  async createUser(data: { name: string; email: string; password: string }) {
    return db.insert(users).values(data).returning();
  },

  // 🔐 Update refresh token
  async updateRefreshToken(userId: number, refreshToken: string) {
    return db.update(users).set({ refreshToken }).where(eq(users.id, userId));
  },

  // 🚪 Clear refresh token (logout)
  async clearRefreshToken(userId: number) {
    return db.update(users).set({ refreshToken: '' }).where(eq(users.id, userId));
  },
};
