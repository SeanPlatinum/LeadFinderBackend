import express from 'express';
import { 
  getDMTemplate, 
  updateDMTemplate, 
  getAutoContactSettings, 
  updateAutoContactSettings 
} from '../controllers/settingsController.js';

const router = express.Router();

// DM Template routes
router.get('/dm-template', getDMTemplate);
router.put('/dm-template', updateDMTemplate);

// Auto-contact settings routes
router.get('/auto-contact', getAutoContactSettings);
router.put('/auto-contact', updateAutoContactSettings);

export default router;
