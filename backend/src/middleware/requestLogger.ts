import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const { method, url, ip } = req;
  const userId = (req as any).user?.id || 'anonymous';

  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      message: 'HTTP Request',
      method,
      url,
      ip,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userId,
    });
  });

  next();
};
