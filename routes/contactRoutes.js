import express from 'express'
import {
  sendEmail,
  sendSMS,
  sendFacebookMessage,
} from '../controllers/contactController.js'

const router = express.Router()

router.post('/email', sendEmail)
router.post('/sms', sendSMS)
router.post('/facebook', sendFacebookMessage)

export default router
