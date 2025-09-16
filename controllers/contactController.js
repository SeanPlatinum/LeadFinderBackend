import nodemailer from 'nodemailer'
import twilio from 'twilio'
import { chromium } from 'playwright'

const {
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_PHONE_NUMBER,
  EMAIL_HOST,
  EMAIL_PORT,
  EMAIL_USER,
  EMAIL_PASS,
  FACEBOOK_EMAIL,
  FACEBOOK_PASS,
} = process.env

// Email
export async function sendEmail(req, res) {
  const { to, subject, message } = req.body

  const transporter = nodemailer.createTransport({
    host: EMAIL_HOST,
    port: EMAIL_PORT,
    secure: true,
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  })

  try {
    await transporter.sendMail({
      from: `"HVAC Services" <${EMAIL_USER}>`,
      to,
      subject,
      text: message,
    })
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, error: err.message })
  }
}

// SMS
export async function sendSMS(req, res) {
  const { to, message } = req.body

  const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

  try {
    await client.messages.create({
      body: message,
      from: TWILIO_PHONE_NUMBER,
      to,
    })
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, error: err.message })
  }
}

// Facebook (Playwright)
export async function sendFacebookMessage(req, res) {
  const { facebookName, message } = req.body

  try {
    const browser = await chromium.launch({ headless: true })
    const context = await browser.newContext()
    const page = await context.newPage()

    await page.goto('https://www.facebook.com/login')
    await page.fill('#email', FACEBOOK_EMAIL)
    await page.fill('#pass', FACEBOOK_PASS)
    await page.click('[name="login"]')
    await page.waitForLoadState('networkidle')

    await page.goto(`https://www.facebook.com/${facebookName}`)
    await page.click('text=Message', { timeout: 8000 }).catch(() => {})
    await page.waitForTimeout(2000)
    await page.keyboard.type(message)
    await page.keyboard.press('Enter')

    await browser.close()
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, error: err.message })
  }
}
