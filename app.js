import dotenv from 'dotenv';
if (process.env.NODE_ENV !== 'production') {
  const dotenv = await import('dotenv');
  dotenv.config();
}
import express from 'express';
import multer from 'multer';
import homeR from './src/routes/homeRoutes.js';
import userR from './src/routes/userRoutes.js';
import tokenR from './src/routes/TokenRoutes.js';
import StudentC from './src/routes/StudentRoutes.js';
import PhotoC from './src/routes/PhotoRoutes.js';
import trainingCenter from './src/routes/trainingCenterR.js';
import workoutC from './src/routes/workoutR.js';

class App {
  constructor() {
    this.app = express();
    this.middlewares();
    this.routes();
    this.errorsHandle();
  }

  middlewares() {
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(express.json());
  }
  routes() {
    this.app.use('/', homeR);
    this.app.use('/users', userR);
    this.app.use('/tokens', tokenR);
    this.app.use('/students', StudentC);
    this.app.use('/photos', PhotoC);
    this.app.use('/centers', trainingCenter);
    this.app.use('/plans', workoutC);
  }
  errorsHandle() {
    this.app.use((err, req, res, next) => {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ erro: err.message });
      }

      if (err instanceof Error) {
        return res.status(400).json({ erro: err.message });
      }

      return res.status(500).json({ erro: 'Internal server error' });
    });
  }
}
export default new App().app;
