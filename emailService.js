// ============================================================
// Email Service — Order Confirmation Emails via Nodemailer
// ============================================================

const nodemailer = require('nodemailer');

// Create a reusable transporter
// Uses Ethereal (free test SMTP) by default — preview emails in browser
// To use Gmail: set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS env vars
let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  // Check for custom SMTP config (Gmail, Outlook, etc.)
  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    console.log('  📧  Email: Using custom SMTP server');
  } else {
    // Auto-create an Ethereal test account (emails captured online, not actually sent)
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('  📧  Email: Using Ethereal test account (preview emails in browser)');
    console.log(`  ➜  Ethereal User: ${testAccount.user}`);
  }

  return transporter;
}

// Build the HTML email template
function buildOrderEmailHTML(order) {
  const itemsHTML = order.items.map(item => `
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-size: 14px; color: #333;">
        ${item.name}
      </td>
      <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: center; font-size: 14px; color: #666;">
        ×${item.quantity}
      </td>
      <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right; font-size: 14px; font-weight: 600; color: #333;">
        ₹${(item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Arial, sans-serif;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">

      <!-- Header -->
      <div style="background: linear-gradient(135deg, #10B981, #059669); border-radius: 16px 16px 0 0; padding: 30px; text-align: center;">
        <h1 style="margin: 0; color: white; font-size: 28px;">🥬 FreshCart</h1>
        <p style="margin: 8px 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">Premium Grocery Shopping</p>
      </div>

      <!-- Body -->
      <div style="background: white; padding: 30px; border-radius: 0 0 16px 16px; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">

        <!-- Success Icon -->
        <div style="text-align: center; margin-bottom: 20px;">
          <div style="font-size: 48px;">✅</div>
          <h2 style="margin: 10px 0 5px; color: #1a1a2e; font-size: 22px;">Order Confirmed!</h2>
          <p style="margin: 0; color: #666; font-size: 14px;">
            Thank you, <strong>${order.customer}</strong>! Your order is being prepared.
          </p>
        </div>

        <!-- Order Details -->
        <div style="background: #f8fafc; border-radius: 12px; padding: 20px; margin: 20px 0;">
          <table style="width: 100%; font-size: 13px; color: #666;">
            <tr>
              <td style="padding: 4px 0;"><strong style="color: #333;">Order ID</strong></td>
              <td style="text-align: right; font-family: monospace; color: #10B981; font-weight: 600;">
                #${order.id.slice(0, 8).toUpperCase()}
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 0;"><strong style="color: #333;">Status</strong></td>
              <td style="text-align: right; color: #10B981;">✓ Confirmed</td>
            </tr>
            <tr>
              <td style="padding: 4px 0;"><strong style="color: #333;">Date</strong></td>
              <td style="text-align: right;">${new Date(order.createdAt).toLocaleDateString('en-IN', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0;"><strong style="color: #333;">Delivery To</strong></td>
              <td style="text-align: right;">${order.address}</td>
            </tr>
          </table>
        </div>

        <!-- Items Table -->
        <h3 style="margin: 20px 0 10px; color: #1a1a2e; font-size: 16px;">🛒 Your Items</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 2px solid #10B981;">
              <th style="text-align: left; padding: 8px 0; font-size: 12px; color: #999; text-transform: uppercase;">Item</th>
              <th style="text-align: center; padding: 8px 0; font-size: 12px; color: #999; text-transform: uppercase;">Qty</th>
              <th style="text-align: right; padding: 8px 0; font-size: 12px; color: #999; text-transform: uppercase;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <!-- Total -->
        <div style="margin-top: 16px; padding: 16px; background: linear-gradient(135deg, #10B981, #059669); border-radius: 10px; display: flex; justify-content: space-between;">
          <table style="width: 100%;">
            <tr>
              <td style="color: rgba(255,255,255,0.9); font-size: 16px; font-weight: 600;">Total Paid</td>
              <td style="text-align: right; color: white; font-size: 22px; font-weight: 800;">₹${order.total.toFixed(2)}</td>
            </tr>
          </table>
        </div>

        <!-- Footer Message -->
        <div style="text-align: center; margin-top: 24px; padding-top: 20px; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 13px; margin: 0;">
            🚚 Your groceries will be delivered fresh to your doorstep!
          </p>
          <p style="color: #999; font-size: 12px; margin: 8px 0 0;">
            Questions? Reply to this email or call us at +91 1800-FRESH-00
          </p>
        </div>
      </div>

      <!-- Bottom Footer -->
      <div style="text-align: center; padding: 20px; color: #999; font-size: 11px;">
        © 2026 FreshCart. Freshness delivered to your door.<br>
        This is an automated order confirmation email.
      </div>
    </div>
  </body>
  </html>
  `;
}

// Send order confirmation email
async function sendOrderConfirmation(order, recipientEmail) {
  try {
    const transport = await getTransporter();

    const mailOptions = {
      from: '"🥬 FreshCart" <orders@freshcart.in>',
      to: recipientEmail,
      subject: `✅ Order Confirmed — #${order.id.slice(0, 8).toUpperCase()} | FreshCart`,
      html: buildOrderEmailHTML(order)
    };

    const info = await transport.sendMail(mailOptions);

    // If using Ethereal, get the preview URL
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`  📧  Email preview: ${previewUrl}`);
    }

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: previewUrl || null
    };
  } catch (err) {
    console.error('  ❌  Email send failed:', err.message);
    return { success: false, error: err.message };
  }
}

module.exports = { sendOrderConfirmation };
