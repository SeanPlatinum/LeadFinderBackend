import express from 'express';
import { addLead, getLeads, updateLead, getLead } from '../controllers/leadsController.js';

const router = express.Router();
router.post('/add', addLead);
router.get("/", getLeads);
router.get("/:id", getLead);
router.patch("/:id", updateLead);

export default router;
