// src/routes/userRoutes.ts
import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { 
    createUserSchema, 
    updateUserSchema, 
    idParamSchema, 
    paginationQuerySchema
} from '../dto/user.dto';
import { asyncHandler } from '../utils/asyncHandler';

export const userRoutes = Router();

userRoutes.get(
    '/',
    validate(paginationQuerySchema, 'query'),
    asyncHandler(UserController.getAll)
);

userRoutes.get(
    '/:id',
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.getById)
);

userRoutes.post(
    '/',
    validate(createUserSchema, 'body'),
    asyncHandler(UserController.create)
);

userRoutes.post(
    '/', authMiddleware, 
    validate(createUserSchema, 'body'), 
    asyncHandler(UserController.create)
);

userRoutes.put(
    '/:id',
    validate(idParamSchema, 'params'),
    validate(updateUserSchema, 'body'),
    asyncHandler(UserController.update)
);

userRoutes.delete(
    '/:id',
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.delete)
);