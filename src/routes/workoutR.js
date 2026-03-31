import { Router } from 'express';
import workoutController from '../controllers/workoutController.js';
import LoginReq from '../middlewares/LoginReq.js';

const router = new Router();

router.post('/', LoginReq, workoutController.store);
router.put('/:id', LoginReq, workoutController.update);
router.delete('/:id', LoginReq, workoutController.delete);
router.post('/:id', LoginReq, workoutController.integracao);

export default router;
