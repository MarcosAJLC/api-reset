import { Router } from 'express';
import training_centerController from '../controllers/training_centerController.js';
import LoginReq from '../middlewares/LoginReq.js';

const router = new Router();

router.post('/', LoginReq, training_centerController.store);
router.put('/:id', LoginReq, training_centerController.update);
router.delete('/:id', LoginReq, training_centerController.delete);
export default router;
