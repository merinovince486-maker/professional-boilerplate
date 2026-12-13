import Joi from 'joi';

export const createTaskSchema = Joi.object({
    title: Joi.string().min(2).max(150).required().messages({
        'string.min': 'Title must be at least 2 characters',
        'any.required': 'Title is required',
    }),
    description: Joi.string().max(2000).allow('', null).optional(),
    status: Joi.string().valid('todo', 'in_progress', 'done').default('todo'),
    dueDate: Joi.date().iso().allow(null).optional(),
}).unknown(false);