import express from 'express';
import {
  getDashboardStats,
  getRecentPosts,
  getCategoryData,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', protect, getDashboardStats);
router.get('/recent-posts', getRecentPosts);
router.get('/categories', getCategoryData);

export default router;
