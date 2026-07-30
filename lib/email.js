import nodemailer from 'nodemailer';

// For production, configure with real email service
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
  port: process.env.EMAIL_PORT || 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendVerificationEmail(email, verificationCode) {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@wimshare.academy',
    to: email,
    subject: 'Verify your Wimshare Academy Account',
    html: `
      <div style="font-family: Poppins, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #E88BA3 0%, #F5A5B8 100%); padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0;">Wimshare Academy</h1>
        </div>
        <div style="background: #FDF7F5; padding: 30px; border-radius: 0 0 8px 8px;">
          <p style="color: #2D2D2D; font-size: 16px;">Hi there,</p>
          <p style="color: #2D2D2D; font-size: 14px;">Your verification code is:</p>
          <div style="background: #E88BA3; color: white; padding: 15px; border-radius: 8px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${verificationCode}
          </div>
          <p style="color: #2D2D2D; font-size: 14px;">This code expires in 15 minutes.</p>
          <p style="color: #2D2D2D; font-size: 14px; margin-top: 20px;">Best regards,<br/>Wimshare Academy Team</p>
        </div>
        <div style="background: #F5F5F5; padding: 20px; text-align: center; font-size: 12px; color: #999;">
          <p style="margin: 0;">Created by Kristine Mae Vencio © 2026</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

export async function sendPasswordResetEmail(email, resetToken) {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@wimshare.academy',
    to: email,
    subject: 'Reset Your Wimshare Academy Password',
    html: `
      <div style="font-family: Poppins, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #E88BA3 0%, #F5A5B8 100%); padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0;">Wimshare Academy</h1>
        </div>
        <div style="background: #FDF7F5; padding: 30px; border-radius: 0 0 8px 8px;">
          <p style="color: #2D2D2D; font-size: 16px;">Hi there,</p>
          <p style="color: #2D2D2D; font-size: 14px;">Your password reset link:</p>
          <a href="${resetToken}" style="background: #E88BA3; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; display: inline-block; margin: 20px 0;">Reset Password</a>
          <p style="color: #2D2D2D; font-size: 14px;">This link expires in 1 hour.</p>
          <p style="color: #2D2D2D; font-size: 14px; margin-top: 20px;">Best regards,<br/>Wimshare Academy Team</p>
        </div>
        <div style="background: #F5F5F5; padding: 20px; text-align: center; font-size: 12px; color: #999;">
          <p style="margin: 0;">Created by Kristine Mae Vencio © 2026</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}
