import express from 'express';
import { 
  addContactAttempt, 
  getContactAttempts, 
  updateContactAttempt 
} from '../controllers/contactAttemptsController.js';

const router = express.Router();

router.post('/', addContactAttempt);
router.get('/', getContactAttempts);
router.patch('/:id', updateContactAttempt);

export default router;
