import express from 'express';
import { 
  updateProfile, 
  changePassword, 
  getUsers, 
  inviteUser 
} from '../controllers/userController.js'; // 👈 Move logic here
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Profile & Security
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Team Members
router.get('/', protect, getUsers); // 👈 Fetch all members
router.post('/invite', protect, inviteUser); // 👈 Invite new member

export default router;