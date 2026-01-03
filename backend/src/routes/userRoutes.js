import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  getUserAgents,
  deleteUser,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Get user usage stats (protected route)
router.get('/stats', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    res.status(200).json({
      success: true,
      data: {
        requestsThisMonth: user.requestsThisMonth || 0,
        totalRequests: user.totalRequests || 0
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

router.get('/:id', getUserProfile);
router.put('/:id', protect, updateUserProfile);
router.get('/:id/agents', getUserAgents);
router.delete('/:id', protect, deleteUser);

export default router;
