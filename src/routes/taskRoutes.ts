import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createTaskSchema } from '../dto/task.dto';
import { asyncHandler } from '../utils/asyncHandler';

export const taskRoutes = Router();

taskRoutes.use(authMiddleware);

taskRoutes.get('/', asyncHandler(TaskController.getMine));
taskRoutes.post('/', validate(createTaskSchema), asyncHandler(TaskController.create));