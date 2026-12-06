import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GOOGLE_USER,
    pass:process.env.GMAIL_APP_PASSWORD 
  },
});

transporter 
  .verify()
  .then(() => {
    console.log("Transporter is ready"); 
  })
  .catch((err) => { 
    console.log("Email transporter varification failed", err);
  });

export async function sendEmail({ to, subject, html, text }) {
  const mailOptions = {
    from: process.env.GOOGLE_USER,
    to,
    subject,
    html,
    text,
  };

  const details = await transporter.sendMail(mailOptions);
  console.log("Email sent", details);

  return details;
}
