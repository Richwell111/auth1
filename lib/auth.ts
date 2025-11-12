// import { betterAuth } from "better-auth";
// import { drizzleAdapter } from "better-auth/adapters/drizzle";
// import { db } from "@/db";
// import { nextCookies } from "better-auth/next-js";
// // your drizzle instance
// import { Resend } from "resend";
// import ForgotPasswordEmail from "@/components/emails/reset-password";

// const resend = new Resend(process.env.RESEND_API_KEY);
//  // ✅ Nodemailer transport config
//  const transporter = nodemailer.createTransport({
//         service: "gmail", // or SMTP config
//         auth: {
//           user: process.env.SMTP_EMAIL,
//           pass: process.env.SMTP_PASSWORD,
//         },
//       });
// export const auth = betterAuth({
//   database: drizzleAdapter(db, {
//     provider: "pg",
//     // or "mysql", "sqlite"
//   }),
//   emailAndPassword: {
//     enabled: true,
//     // sendResetPassword: async ({ user, url }) => {
//     //   resend.emails.send({
//     //     from: "Acme <onboarding@resend.dev>",
//     //     to: user.email,
//     //     subject: "Reset your password",
//     //     react:ForgotPasswordEmail({username:user.name,resetUrl:url,userEmail:user.email}),
//     //   });
//     // },
//     onPasswordReset: async ({ user }, request) => {
//       // your logic here
//       console.log(`Password for user ${user.email} has been reset.`);
//     },
//   },
//   socialProviders: {
//     google: {
//       prompt: "select_account",
//       clientId: process.env.GOOGLE_CLIENT_ID as string,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
//     },
//   },
//   plugins: [nextCookies()],
// });
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import { nextCookies } from "better-auth/next-js";
import nodemailer from "nodemailer";
import { render } from "@react-email/render";
import ForgotPasswordEmail from "@/components/emails/reset-password";
import VerifyEmail from "@/components/emails/verify"; // ✅ make sure this exists

// ✅ Create reusable transporter using your SMTP credentials
const transporter = nodemailer.createTransport({
  service: "gmail", // You can change this to any SMTP provider
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),

  // ✅ Email Verification
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      try {
        const html = await render(
          VerifyEmail({
            username: user.name ?? "User",
            verifyUrl: url,
          })
        );

        await transporter.sendMail({
          from: `"Support" <${process.env.SMTP_EMAIL}>`,
          to: user.email,
          subject: "Verify your email address",
          html,
        });

        console.log(`✅ Verification email sent to ${user.email}`);
      } catch (error) {
        console.error("❌ Failed to send verification email:", error);
      }
    },
    sendOnSignUp: true,
  },

  // ✅ Password Reset (with Nodemailer)
  emailAndPassword: {
    enabled: true,

    sendResetPassword: async ({ user, url }) => {
      try {
        const emailHtml = await render(
          ForgotPasswordEmail({
            username: user.name ?? "User",
            resetUrl: url,
            userEmail: user.email,
          })
        );

        await transporter.sendMail({
          from: `"Support" <${process.env.SMTP_EMAIL}>`,
          to: user.email,
          subject: "Reset your password",
          html: emailHtml,
        });

        console.log(`✅ Password reset email sent to ${user.email}`);
      } catch (error) {
        console.error("❌ Failed to send reset password email:", error);
      }
    },

    onPasswordReset: async ({ user }) => {
      console.log(`🔒 Password successfully reset for ${user.email}`);
    },

    requireEmailVerification: true, // ✅ users must verify before login
  },

  // ✅ Google Auth
  socialProviders: {
    google: {
      prompt: "select_account",
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  plugins: [nextCookies()],
});
