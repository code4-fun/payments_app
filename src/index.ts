import { app } from './app';
import { logger } from './logger';

const port = process.env.PORT || 3000;

const start = async () => {
  app.listen(port, () => {
    logger.info('Server started', { port });
  });
};

start();
