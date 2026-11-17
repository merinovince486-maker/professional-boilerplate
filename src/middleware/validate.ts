// src/middleware/validate.ts

import { Request, Response, NextFunction, RequestHandler } from 'express';
import Joi from 'joi';
import { ValidationError } from '../utils/errors';

type ValidationSource = 'body' | 'params' | 'query';

export const validate = (
    schema: Joi.ObjectSchema,
    source: ValidationSource = 'body'
): RequestHandler => {
    return (req: Request, res: Response, next: NextFunction) => {
        const { error, value } =
        schema.validate(req[source], {
            abortEarly: false,
            stripUnknown: true,
            convert: true,
        });

        if (error) {
            const details = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
                type: detail.type,
            }));

            const message = details.map(d => d.message).join(', ');
            
            return next(new ValidationError(message, details));
        }

        switch (source) {
            case 'body':
                res.locals.validatedBody = value;
                break;

            case 'params':
                res.locals.validatedParams = value;
                break;

            case 'query':
                res.locals.validatedQuery = value;
                break;
        }
        next();
    };
};