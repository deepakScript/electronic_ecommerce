import type { InferSelectModel } from "drizzle-orm";
import { users } from '@/schema/user.js';
import { roleEnum } from './../../schema/user.js';

export interface updateUserDTO {
  id: number;
  name: string;
  email: string;
  password: string;
  generateRefreshToken: string;
  role: typeof roleEnum;
  createdAt: Date;
}

// This represents a complete row/document in your database
export type UserEntity = InferSelectModel<typeof users>;