import { Request, Response, NextFunction } from 'express';
import { CustomError } from '../errors/custom-error';
import { logger } from '../logger';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (
    err.name === 'SyntaxError' &&
    'body' in err
  ) {
    logger.warn('Invalid JSON body', {
      path: req.originalUrl,
      message: err.message,
    });

    return res.status(400).send({
      errors: [{ message: 'Invalid JSON' }]
    });
  }

  if (err instanceof CustomError) {
    logger.warn('Handled application error', {
      name: err.name,
      message: err.message,
      statusCode: err.statusCode,
    });

    return res.status(err.statusCode).send({ errors: err.serializeErrors() });
  }

  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
    path: req.originalUrl,
  });

  res.status(500).send({
    errors: [{ message: 'Internal server error' }]
  });
};
