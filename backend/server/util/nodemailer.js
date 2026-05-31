import nodemailer from 'nodemailer'
import path from 'path'
import { fileURLToPath } from 'url'
import 'dotenv/config'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const BANNER_PATH = path.join(__dirname, '../public/banner.png')

const transporter = nodemailer.createTransport({
	service: 'Gmail',
	host: 'smtp.gmail.com',
	port: 587,
	secure: false,
	auth: {
		user: process.env.GMAIL_USER,
		pass: process.env.GMAIL_PASSWORD,
	},
})

export async function sendEmail(
	toAddress,
	subject,
	text,
	html,
	attachments = []
) {
	if (!process.env.GMAIL_USER || !process.env.GMAIL_PASSWORD) {
		throw new Error('No gmail config in .env!')
	}
	const mailOptions = {
		from: process.env.GMAIL_USER,
		to: toAddress,
		subject,
		text,
	}
	if (html) {
		mailOptions.html = html
	}
	if (attachments.length > 0) {
		mailOptions.attachments = attachments
	}

	try {
		const info = await transporter.sendMail(mailOptions)
		console.log('Email sent: ', info.response)
		return info
	} catch (error) {
		console.error('Email error:', error)
		throw error
	}
}

function buildEmailHtml(contentHtml) {
	const year = new Date().getFullYear()
	return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>IoT Monitor</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f3f4f6;padding:48px 16px;">
    <tr>
      <td align="center">

        <table cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1),0 2px 4px -1px rgba(0,0,0,0.06);">

          <!-- ── Banner ── -->
          <tr>
            <td style="padding:0;line-height:0;">
              <img src="cid:banner@iotmanager" alt="IoT Manager" width="560"
                   style="display:block;width:100%;max-width:560px;height:auto;border:0;" />
            </td>
          </tr>

          <!-- ── Content ── -->
          <tr>
            <td style="padding:36px 40px 32px;">
              ${contentHtml}
            </td>
          </tr>

          <!-- ── Footer ── -->
          <tr>
            <td style="padding:20px 40px 28px;border-top:1px solid #f3f4f6;">
              <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;line-height:1.7;">
                This message was sent automatically by IoT Monitor &bull; ${year}<br/>
                Please do not reply to this email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export async function generateMail(toAddress, subject, contentHtml) {
	return sendEmail(toAddress, subject, '', buildEmailHtml(contentHtml), [
		{
			filename: 'banner.png',
			path: BANNER_PATH,
			cid: 'banner@iotmanager',
		},
	])
}
