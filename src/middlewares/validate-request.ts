import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { RequestValidationError } from '../errors/request-validation-error';
import { logger } from '../logger';

export const validateRequest = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    logger.warn('Request validation failed', {
      errors: errors.array(),
      path: req.originalUrl,
    });

    throw new RequestValidationError(errors.array());
  }

  next();
};
