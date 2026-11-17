// src/controllers/userController.ts
import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { sendSuccess, sendCreated, sendNoContent, sendPaginated, createPaginationMeta } from '../utils/response';
import { createLogger } from '../utils/logger';

const logger = createLogger('UserController');

export class UserController {
    static async getAll(req: Request, res: Response) {
        const { 
            page = 1, 
            limit = 10, 
            sort = 'createdAt',
            order = 'DESC' 
        } = res.locals.validatedQuery;

            const [users, total] = await 
            UserService.findAll({
                page: Number(page),
                limit: Number(limit),
                sort,
                order,
            });

            const meta = createPaginationMeta(
                total, 
                Number(page), 
                Number(limit)
            );

            logger.info('Users retrieved', { count: total, page, limit });
            sendPaginated(res, users, meta);
    }

    static async getById(req: Request, res: Response) {
        const id = Number(
            res.locals.validatedParams.id
        );
        const user = await UserService.findById(id);

        logger.info('User retrieved', { userId: id });

        sendSuccess(res, user);
    }    

    static async create(req: Request, res: Response) {

        console.log('Request Body:', req.body);

        const user = await UserService.create(req.body);

        logger.info('User Created', { 
            userId: user.id, 
            email: user.email 
        });

        sendCreated(
            res, 
            user, 
            'User created successfully'
        );
    }

    static async update(req: Request, res: Response) {
        const id = Number(
            res.locals.validatedParams.id
        );

        const user = await UserService.update(
            id, res.locals.validatedBody
        );

        logger.info('User updated', { userId: id });

        sendSuccess(
            res, 
            user, 
            'User updated sucessfully'
        );
    }

    static async delete(req: Request, res: Response) {

        const id = Number(res.locals.validatedParams.id);
        await UserService.delete(id);

        logger.info('User delete', { userId: id });
        sendNoContent(res);
    }
}