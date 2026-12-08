
// import nodemailer from "nodemailer";

// const transporter = nodemailer.createTransport({
//     host: "smtp.gmail.com",
//     port: 465,
//     secure: true,

//     auth: {
//         user: process.env.SMTP_EMAIL,
//         pass: process.env.SMTP_APP_PASSWORD
//     }
// });

// const sendEmail = async (to, subject, html) => {
//     try {
//         const info = await transporter.sendMail({
//             from: `"Food Delivery App" <${process.env.SMTP_EMAIL}>`,
//             to,
//             subject,
//             html
//         });

//         console.log("Email sent:", info.messageId);

//         return true;
//     } catch (error) {
//         console.error("Email sending failed:", error.message);
//         throw error;
//     }
// };

// export default sendEmail;








// import nodemailer from "nodemailer";

// const transporter = nodemailer.createTransport({
//     host: "smtp.gmail.com",
//     port: 465,
//     secure: true,

//     auth: {
//         user: process.env.SMTP_EMAIL,
//         pass: process.env.SMTP_APP_PASSWORD
//     }
// });

// // Verify SMTP connection
// transporter.verify((error, success) => {
//     if (error) {
//         console.error("SMTP Connection Error:", error.message);
//     } else {
//         console.log("SMTP Server is ready to send emails");
//     }
// });

// const sendEmail = async (to, subject, html) => {
//     try {
//         const info = await transporter.sendMail({
//             from: `"Food Delivery App" <${process.env.SMTP_EMAIL}>`,
//             to,
//             subject,
//             html
//         });

//         console.log("Email sent:", info.messageId);

//         return true;

//     } catch (error) {
//         console.error("Email sending failed:", error);
//         throw error;
//     }
// };

// export default sendEmail;



import nodemailer from "nodemailer";

// Check whether SMTP credentials are loaded (actual values are never printed)
console.log("SMTP DEBUG:", {
    emailLoaded: Boolean(process.env.SMTP_EMAIL?.trim()),
    passwordLoaded: Boolean(process.env.SMTP_APP_PASSWORD?.trim()),
    emailLength: process.env.SMTP_EMAIL?.trim().length || 0,
    passwordLength: process.env.SMTP_APP_PASSWORD?.trim().length || 0
});

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,

    auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_APP_PASSWORD
    }
});

// Verify SMTP connection
transporter.verify((error, success) => {
    if (error) {
        console.error("SMTP Connection Error:", error.message);
    } else {
        console.log("SMTP Server is ready to send emails");
    }
});

const sendEmail = async (to, subject, html) => {
    try {
        const info = await transporter.sendMail({
            from: `"Food Delivery App" <${process.env.SMTP_EMAIL}>`,
            to,
            subject,
            html
        });

        console.log("Email sent:", info.messageId);
        return true;

    } catch (error) {
        console.error("Email sending failed:", error.message);
        throw error;
    }
};

export default sendEmail;
