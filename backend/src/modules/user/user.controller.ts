// user.controller.ts
import * as userService from '@/modules/user/user.service.js';
import { updateUserSchema } from '@/validation/user.validation.js';
import type { Request, Response } from 'express';

// Utility to check if user is admin or accessing their own resource
const isSelfOrAdmin = (req: Request, id: string) => {
  return req.user?.role === 'admin' || String(req.user?.id) === id;
};

export async function getAllUsers(req: Request, res: Response) {
  const users = await userService.getAllUsers();
  res.json(users);
}

export async function getUserById(req: Request, res: Response) {
  const id = req.params.id as string;

  if (!id || !isSelfOrAdmin(req, id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const user = await userService.getUserById(id);
  res.json(user);
}

export async function updateUser(req: Request, res: Response) {
  const id = req.params.id as string;

  if (!id || !isSelfOrAdmin(req, id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const data = updateUserSchema.parse(req.body);
  const updated = await userService.updateUser(id, data);
  res.json(updated);
}

export async function deleteUser(req: Request, res: Response) {
  const id = req.params.id as string;

  if (!id) {
    return res.status(400).json({ message: 'ID required' });
  }

  await userService.deleteUser(id);
  res.json({ message: 'User deleted' });
}
