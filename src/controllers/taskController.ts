import { Request, Response } from 'express';
import { TaskService } from '../services/taskService';
import { sendCreated, sendSuccess } from '../utils/response';
import { createLogger } from '../utils/logger';

const logger = createLogger('TaskController');

export class TaskController {
    static async create(req: Request, res: Response) {
        const task = await TaskService.create(req.user!.userId, res.locals.validatedBody);
        logger.info('Task created', { taskId: task.id, userId: req.user!.userId });
        sendCreated(res, task, 'Task created successfully');
    }

    static async getMine(req: Request, res: Response) {
        const tasks = await TaskService.findByUser(req.user!.userId);
        sendSuccess(res, tasks);
    }
}