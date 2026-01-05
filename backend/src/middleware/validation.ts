import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { AppError } from './errorHandler';

export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err: any) => ({
      field: err.path,
      message: err.msg,
    }));
    throw new AppError(
      `Validation error: ${JSON.stringify(errorMessages)}`,
      400
    );
  }
  next();
};
