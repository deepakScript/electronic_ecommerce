// user.repository.ts
import { db } from '@/config/dbconnection.js';
import { users } from '@/schema/user.js';
import { eq } from 'drizzle-orm';
import type { UserEntity } from './user.interface.js';

export function findAll() {
  return db.select().from(users);
}

export function findById(id: string) {
  return db
    .select()
    .from(users)
    .where(eq(users.id, Number(id))).limit(1);
}

export function update(id: string, data: UserEntity) {
  return db
    .update(users)
    .set(data)
    .where(eq(users.id, Number(id)));
}

export function remove(id: string) {
  return db.delete(users).where(eq(users.id, Number(id)));
}
