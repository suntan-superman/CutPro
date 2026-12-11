import "server-only";
import { Resend } from "resend";
import { business } from "@/data/business";
import { parseNotificationRecipients, sendLeadNotifications as sendCore } from "@/lib/notificationCore";

export async function sendLeadNotifications(lead) {
  const ownerEmails = parseNotificationRecipients(process.env.LEAD_NOTIFICATION_EMAIL);
  const config = {
    apiKey: process.env.RESEND_API_KEY,
    ownerEmail: ownerEmails.length === 1 ? ownerEmails[0] : ownerEmails,
    from: process.env.EMAIL_FROM,
    replyTo: process.env.EMAIL_REPLY_TO,
  };
  let resendClient = null;
  if (config.apiKey && ownerEmails.length && config.from) {
    try {
      resendClient = new Resend(config.apiKey);
    } catch (error) {
      const errorType = error?.name || error?.code || "unknown";
      console.error("CutPro Resend client initialization failed", {
        errorType: typeof errorType === "string" && /^[A-Za-z0-9_.-]{1,80}$/.test(errorType) ? errorType : "unknown",
      });
      resendClient = null;
    }
  }
  return sendCore(lead, { config, resendClient, brand: business });
}
