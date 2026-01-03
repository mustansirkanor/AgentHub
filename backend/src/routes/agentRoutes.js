import express from 'express';
import {
  getAllAgents,
  getAgentById,
  createAgent,
  updateAgent,
  deleteAgent,
  executeAgent,
  uploadMiddleware,
} from '../controllers/agentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllAgents);
router.get('/:id', getAgentById);
router.post('/', protect, uploadMiddleware, createAgent);
router.put('/:id', protect, updateAgent);
router.delete('/:id', protect, deleteAgent);
router.post('/:id/execute', protect, executeAgent);

export default router;
