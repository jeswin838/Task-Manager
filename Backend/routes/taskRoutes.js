import express from 'express';
import { getTasks, createTask, updateTaskStatus } from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:projectId', protect, getTasks);
router.post('/', protect, createTask);
router.put('/:id/status', protect, updateTaskStatus);

export default router;