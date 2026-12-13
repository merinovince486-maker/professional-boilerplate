import { AppDataSource } from '../config/data-source';
import { Task } from '../entities/Task';

const taskRepository = AppDataSource.getRepository(Task);

export class TaskService {
    static async create(userId: number, data: {
        title: string;
        description?: string | null;
        status?: 'todo' | 'in_progress' | 'done';
        dueDate?: Date | null;
    }): Promise<Task> {
        const task = taskRepository.create({ ...data, userId });
        return taskRepository.save(task);
    }

    static async findByUser(userId: number): Promise<Task[]> {
        return taskRepository.find({
            where: { userId },
            order: { createdAt: 'DESC' },
        });
    }
}