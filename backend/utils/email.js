const nodemailer = require("nodemailer");

// Configuration pour Gmail avec App Password
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "florizinsou@gmail.com",
    pass: process.env.EMAIL_PASS || "eekk xqkz nmci gfcr",
  },
});

/**
 * Envoyer un email
 * @param {string} to - Destinataire
 * @param {string} subject - Sujet
 * @param {string} html - Contenu HTML
 * @returns {Promise}
 */
async function sendEmail(to, subject, html) {
  const mailOptions = {
    from: `"Libra - Bibliothèque" <${process.env.EMAIL_USER || "florianzinsou@gmail.com"}>`,
    to,
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email envoyé: %s", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Erreur envoi email:", error);
    throw error;
  }
}

/**
 * Envoyer le code de réinitialisation de mot de passe
 * @param {string} email - Email du destinataire
 * @param {string} code - Code de réinitialisation
 * @param {string} userName - Nom de l'utilisateur
 */
async function sendPasswordResetCode(email, code, userName) {
  const subject = "🔐 Code de réinitialisation - Libra";

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Réinitialisation mot de passe</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td align="center" style="padding: 40px 0;">
            <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 28px;">📚 Libra</h1>
                  <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Bibliothèque</p>
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="padding: 40px 30px;">
                  <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Réinitialisation du mot de passe</h2>
                  
                  <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                    Bonjour <strong>${userName}</strong>,
                  </p>
                  
                  <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
                    Vous avez demandé la réinitialisation de votre mot de passe. Voici votre code de vérification :
                  </p>
                  
                  <!-- Code Box -->
                  <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                    <tr>
                      <td style="background-color: #f8f9fa; border: 2px dashed #667eea; border-radius: 12px; padding: 25px; text-align: center;">
                        <p style="color: #666666; font-size: 14px; margin: 0 0 10px 0;">Votre code de vérification :</p>
                        <p style="color: #667eea; font-size: 36px; font-weight: bold; letter-spacing: 8px; margin: 0;">${code}</p>
                      </td>
                    </tr>
                  </table>
                  
                  <p style="color: #666666; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
                    ⏰ Ce code expire dans <strong>15 minutes</strong>.
                  </p>
                  
                  <p style="color: #666666; font-size: 14px; line-height: 1.6; margin: 0;">
                    ⚠️ Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
                  </p>
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="background-color: #f8f9fa; padding: 25px 30px; text-align: center;">
                  <p style="color: #999999; font-size: 12px; margin: 0;">
                    Cet email a été envoyé par <strong>Libra</strong><br>
                    © ${new Date().getFullYear()} Libra - Bibliothèque
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  return sendEmail(email, subject, html);
}

/**
 * Envoyer confirmation de changement de mot de passe
 * @param {string} email - Email du destinataire
 * @param {string} userName - Nom de l'utilisateur
 */
async function sendPasswordChangeConfirmation(email, userName) {
  const subject = "✅ Mot de passe modifié - Libra";

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Mot de passe modifié</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td align="center" style="padding: 40px 0;">
            <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 30px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 28px;">📚 Libra</h1>
                  <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Bibliothèque</p>
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="padding: 40px 30px;">
                  <div style="text-align: center; margin-bottom: 25px;">
                    <span style="font-size: 50px;">✅</span>
                  </div>
                  
                  <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px; text-align: center;">Mot de passe modifié</h2>
                  
                  <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0; text-align: center;">
                    Bonjour <strong>${userName}</strong>,
                  </p>
                  
                  <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0; text-align: center;">
                    Votre mot de passe a été modifié avec succès. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
                  </p>
                  
                  <p style="color: #666666; font-size: 14px; line-height: 1.6; margin: 0; text-align: center;">
                    ⚠️ Si vous n'avez pas effectué cette modification, veuillez nous contacter immédiatement.
                  </p>
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="background-color: #f8f9fa; padding: 25px 30px; text-align: center;">
                  <p style="color: #999999; font-size: 12px; margin: 0;">
                    Cet email a été envoyé par <strong>Libra</strong><br>
                    © ${new Date().getFullYear()} Libra - Bibliothèque
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  return sendEmail(email, subject, html);
}

module.exports = {
  sendEmail,
  sendPasswordResetCode,
  sendPasswordChangeConfirmation,
};
