const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // TLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendChallanEmail = async (challan, userEmail, userName) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"PMPL Traffic Enforcement" <${process.env.EMAIL_USER}>`,
    to: userEmail,
    subject: `⚠️ Traffic Challan Notice - ${challan.challanNumber}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 20px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #1a1a2e, #16213e); padding: 30px; text-align: center; }
    .header h1 { color: #f0a500; margin: 0; font-size: 24px; letter-spacing: 2px; }
    .header p { color: #aaa; margin: 5px 0 0; font-size: 13px; }
    .badge { background: #e74c3c; color: white; padding: 8px 20px; border-radius: 20px; display: inline-block; margin: 15px 0; font-weight: bold; }
    .body { padding: 30px; }
    .challan-box { background: #fff9f0; border: 2px solid #f0a500; border-radius: 10px; padding: 20px; margin: 20px 0; }
    .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
    .row:last-child { border-bottom: none; }
    .label { color: #666; font-size: 13px; }
    .value { color: #1a1a2e; font-weight: 600; }
    .fine { font-size: 28px; color: #e74c3c; font-weight: 800; text-align: center; padding: 15px; }
    .footer { background: #1a1a2e; color: #aaa; padding: 20px; text-align: center; font-size: 12px; }
    .status-badge { background: #e74c3c; color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold; }
    .warning { background: #fff3cd; border-left: 4px solid #f0a500; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0; color: #856404; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚌 PMPL Traffic Enforcement</h1>
      <p>Pune Mahanagar Parivahan Mahamandal Ltd.</p>
      <div class="badge">OFFICIAL CHALLAN NOTICE</div>
    </div>
    <div class="body">
      <p>Dear <strong>${userName}</strong>,</p>
      <p>A traffic challan has been issued against your vehicle for unauthorized entry into a designated <strong>PMPL Bus Lane</strong>. Please review the details below.</p>
      
      <div class="challan-box">
        <div class="row">
          <span class="label">Challan Number</span>
          <span class="value">${challan.challanNumber}</span>
        </div>
        <div class="row">
          <span class="label">Vehicle Number</span>
          <span class="value">${challan.vehicleNumber}</span>
        </div>
        <div class="row">
          <span class="label">Violation</span>
          <span class="value">${challan.violationType}</span>
        </div>
        <div class="row">
          <span class="label">Route / Location</span>
          <span class="value">${challan.intrusionLocation.route}${challan.intrusionLocation.busStop ? ' - ' + challan.intrusionLocation.busStop : ''}</span>
        </div>
        <div class="row">
          <span class="label">Date & Time</span>
          <span class="value">${new Date(challan.intrusionTime).toLocaleString('en-IN')}</span>
        </div>
        <div class="row">
          <span class="label">Status</span>
          <span class="status-badge">APPROVED</span>
        </div>
      </div>

      <div class="fine">
        Fine Amount: ₹${challan.fineAmount.toLocaleString('en-IN')}
      </div>

      ${challan.adminRemarks ? `<p><strong>Officer Remarks:</strong> ${challan.adminRemarks}</p>` : ''}

      <div class="warning">
        ⚠️ <strong>Please pay within 30 days</strong> to avoid additional penalties. Login to your PMPL portal to pay online.
      </div>

      <p>Visit your portal: <a href="${process.env.CLIENT_URL}" style="color:#f0a500">${process.env.CLIENT_URL}</a></p>
    </div>
    <div class="footer">
      <p>PMPL Traffic Enforcement System | Pune, Maharashtra</p>
      <p>This is an automated message. Do not reply to this email.</p>
    </div>
  </div>
</body>
</html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (err) {
    console.error('Email send error:', err.message);
    return false;
  }
};

const sendWelcomeEmail = async (email, name, role) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: `"PMPL System" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Welcome to PMPL Route Monitoring System',
    html: `
      <div style="font-family: Arial; max-width:500px; margin: auto; padding: 30px; background:#f9f9f9; border-radius:10px;">
        <h2 style="color:#1a1a2e;">Welcome, ${name}! 🚌</h2>
        <p>Your ${role === 'admin' ? 'Admin (Police Officer)' : 'Vehicle Owner'} account has been created successfully on the <strong>PMPL Route Monitoring System</strong>.</p>
        <p>You can now login at: <a href="${process.env.CLIENT_URL}" style="color:#f0a500">${process.env.CLIENT_URL}</a></p>
        <p style="color:#666; font-size:12px;">PMPL Traffic Enforcement | Pune, Maharashtra</p>
      </div>
    `,
  };
  try {
    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Welcome email error:', err.message);
  }
};

module.exports = { sendChallanEmail, sendWelcomeEmail };
