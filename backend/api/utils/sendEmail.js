const transporter = require('../config/nodemailer');

const sendEmail = async (
    to,
    subject,
    html,
    attachments = []
) => {

    try {

        const info = await transporter.sendMail({

            from: `"Beautiva" <${process.env.EMAIL_USER}>`,

            to,

            subject,

            html,

            attachments

        });

        console.log(
            'Email sent successfully:',
            info.messageId
        );

        return {
            success: true,
            messageId: info.messageId
        };

    } catch (error) {

        console.error(
            'Email sending error:',
            error.message
        );

        throw new Error('Unable to send email');

    }

};

module.exports = sendEmail;