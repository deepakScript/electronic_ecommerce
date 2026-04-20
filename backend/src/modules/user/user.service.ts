// user.service.ts
import { findAll, findById, update, remove } from '@/modules/user/user.repository.js';

export function getAllUsers() {
  return findAll();
}

export function getUserById(id: string) {
  return findById(id);
}

export function updateUser(id: string, data: any) {
  return update(id, data);
}

export function deleteUser(id: string) {
  return remove(id);
}
