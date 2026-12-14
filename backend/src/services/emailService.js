import { createMailTransporter, getMailConfig } from '../config/mail.js';
import { env } from '../config/env.js';
import logger from '../utils/logger.js';

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const plainTextToHtml = (value = '') =>
  escapeHtml(value).replace(/\r\n|\r|\n/g, '<br/>');

const absoluteUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const base = (env.app.apiUrl || env.app.frontendUrl || '').replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};

const sendMail = async ({ to, subject, html, text }) => {
  const transporter = createMailTransporter();
  const mailConfig = getMailConfig();

  const mailOptions = {
    from: mailConfig.from,
    to,
    subject,
    html,
    text,
  };

  if (!transporter) {
    logger.warn(`SMTP not configured — skipped email "${subject}" to ${to}`);
    return { sent: false };
  }

  try {
    await transporter.sendMail(mailOptions);
    logger.info(`Email sent to ${to}: ${subject}`);
    return { sent: true };
  } catch (error) {
    logger.error(`Failed to send email to ${to}:`, error.message);
    return { sent: false, error: error.message };
  }
};

/**
 * Send a password reset email.
 * Falls back to logging the reset URL when SMTP is not configured.
 */
export const sendPasswordResetEmail = async ({
  email,
  fullName,
  resetToken,
}) => {
  const resetUrl = `${env.app.frontendUrl}/reset-password?token=${resetToken}`;
  const transporter = createMailTransporter();
  const mailConfig = getMailConfig();

  const mailOptions = {
    from: mailConfig.from,
    to: email,
    subject: 'AppZ Makers — Password Reset Request',
    html: `
      <p>Hello ${fullName},</p>
      <p>You requested a password reset for your AppZ Makers admin account.</p>
      <p><a href="${resetUrl}">Reset your password</a></p>
      <p>This link expires in ${env.jwt.resetExpire}.</p>
      <p>If you did not request this, please ignore this email.</p>
    `,
    text: `Reset your password: ${resetUrl}\nThis link expires in ${env.jwt.resetExpire}.`,
  };

  if (!transporter) {
    logger.warn(
      'SMTP not configured — password reset URL (dev only):',
      resetUrl
    );
    return { sent: false, resetUrl: env.isDevelopment ? resetUrl : undefined };
  }

  try {
    await transporter.sendMail(mailOptions);
    logger.info(`Password reset email sent to ${email}`);
    return { sent: true };
  } catch (error) {
    logger.error('Failed to send password reset email:', error.message);
    return {
      sent: false,
      resetUrl: env.isDevelopment ? resetUrl : undefined,
    };
  }
};

const applicantName = (application) =>
  `${application.firstName || ''} ${application.lastName || ''}`.trim();

const jobTitle = (application) =>
  application.vacancy?.jobTitle || 'the open position';

export const sendApplicationSubmittedEmail = async (application) => {
  const name = applicantName(application);
  const title = jobTitle(application);
  const statusUrl = `${env.app.frontendUrl}/careers/application/${application.applicationNumber}`;

  return sendMail({
    to: application.email,
    subject: `Application Received — ${application.applicationNumber}`,
    html: `
      <p>Hello ${name},</p>
      <p>Thank you for applying for <strong>${title}</strong> at AppZ Makers.</p>
      <p>Your application number is <strong>${application.applicationNumber}</strong>.</p>
      <p>You can check your status anytime:
        <a href="${statusUrl}">${statusUrl}</a>
      </p>
      <p>We will review your application and get back to you soon.</p>
    `,
    text: `Hello ${name},\nThank you for applying for ${title}. Application number: ${application.applicationNumber}. Track status: ${statusUrl}`,
  });
};

export const sendApplicationShortlistedEmail = async (application) => {
  const name = applicantName(application);
  const title = jobTitle(application);

  return sendMail({
    to: application.email,
    subject: `Shortlisted — ${application.applicationNumber}`,
    html: `
      <p>Hello ${name},</p>
      <p>Great news! Your application for <strong>${title}</strong> has been shortlisted.</p>
      <p>Application number: <strong>${application.applicationNumber}</strong>.</p>
      <p>Our team will contact you with the next steps.</p>
    `,
    text: `Hello ${name}, your application ${application.applicationNumber} for ${title} has been shortlisted.`,
  });
};

export const sendInterviewScheduledEmail = async (application) => {
  const name = applicantName(application);
  const title = jobTitle(application);
  const when = application.interviewDate
    ? new Date(application.interviewDate).toLocaleString()
    : 'TBD';
  const mode = application.interviewMode || 'TBD';
  const location =
    application.meetingLink ||
    application.interviewLocation ||
    'Details will follow';

  return sendMail({
    to: application.email,
    subject: `Interview Scheduled — ${application.applicationNumber}`,
    html: `
      <p>Hello ${name},</p>
      <p>Your interview for <strong>${title}</strong> has been scheduled.</p>
      <ul>
        <li><strong>Date/Time:</strong> ${when}</li>
        <li><strong>Mode:</strong> ${mode}</li>
        <li><strong>Location / Link:</strong> ${location}</li>
        <li><strong>Interviewer:</strong> ${application.interviewer || 'HR Team'}</li>
      </ul>
      <p>Application number: <strong>${application.applicationNumber}</strong>.</p>
    `,
    text: `Hello ${name}, interview for ${title} scheduled on ${when} (${mode}). Location/Link: ${location}.`,
  });
};

export const sendOfferSentEmail = async (application) => {
  const name = applicantName(application);
  const title = jobTitle(application);

  return sendMail({
    to: application.email,
    subject: `Offer Letter — ${application.applicationNumber}`,
    html: `
      <p>Hello ${name},</p>
      <p>Congratulations! An offer has been sent for the <strong>${title}</strong> role.</p>
      <p>Application number: <strong>${application.applicationNumber}</strong>.</p>
      <p>Please check your email / contact HR for offer details and next steps.</p>
    `,
    text: `Hello ${name}, congratulations! An offer has been sent for ${title}. Application: ${application.applicationNumber}.`,
  });
};

export const sendApplicationRejectedEmail = async (application) => {
  const name = applicantName(application);
  const title = jobTitle(application);
  const reason = application.rejectionReason
    ? `<p><strong>Feedback:</strong> ${application.rejectionReason}</p>`
    : '';

  return sendMail({
    to: application.email,
    subject: `Application Update — ${application.applicationNumber}`,
    html: `
      <p>Hello ${name},</p>
      <p>Thank you for your interest in <strong>${title}</strong> at AppZ Makers.</p>
      <p>After careful review, we will not be moving forward with your application at this time.</p>
      ${reason}
      <p>We wish you every success in your career journey.</p>
    `,
    text: `Hello ${name}, we will not be moving forward with your application ${application.applicationNumber} for ${title}.`,
  });
};

export const sendApplicationHiredEmail = async (application) => {
  const name = applicantName(application);
  const title = jobTitle(application);

  return sendMail({
    to: application.email,
    subject: `Welcome to AppZ Makers — ${application.applicationNumber}`,
    html: `
      <p>Hello ${name},</p>
      <p>Congratulations! You have been hired for <strong>${title}</strong>.</p>
      <p>Application number: <strong>${application.applicationNumber}</strong>.</p>
      <p>Our HR team will reach out with onboarding details shortly.</p>
      <p>Welcome to AppZ Makers!</p>
    `,
    text: `Hello ${name}, congratulations! You have been hired for ${title}. Application: ${application.applicationNumber}.`,
  });
};

export const sendEnquiryConfirmationEmail = async (enquiry) => {
  const statusUrl = `${env.app.frontendUrl}/contact/status/${enquiry.enquiryNumber}`;

  return sendMail({
    to: enquiry.email,
    subject: `Enquiry Received — ${enquiry.enquiryNumber}`,
    html: `
      <p>Hello ${enquiry.fullName},</p>
      <p>Thank you for contacting AppZ Makers.</p>
      <p>We received your enquiry <strong>${enquiry.enquiryNumber}</strong> regarding
      <strong>${enquiry.subject}</strong>.</p>
      <p>Track status:
        <a href="${statusUrl}">${statusUrl}</a>
      </p>
      <p>Our team will get back to you shortly.</p>
    `,
    text: `Hello ${enquiry.fullName}, we received enquiry ${enquiry.enquiryNumber} (${enquiry.subject}). Track: ${statusUrl}`,
  });
};

export const sendEnquiryAdminNotificationEmail = async (enquiry, adminEmail) => {
  if (!adminEmail) {
    logger.warn('No admin email configured for enquiry notification');
    return { sent: false };
  }

  return sendMail({
    to: adminEmail,
    subject: `New Enquiry — ${enquiry.enquiryNumber}`,
    html: `
      <p>A new contact enquiry was submitted.</p>
      <ul>
        <li><strong>Number:</strong> ${enquiry.enquiryNumber}</li>
        <li><strong>Name:</strong> ${enquiry.fullName}</li>
        <li><strong>Email:</strong> ${enquiry.email}</li>
        <li><strong>Phone:</strong> ${enquiry.phone || 'N/A'}</li>
        <li><strong>Company:</strong> ${enquiry.companyName || 'N/A'}</li>
        <li><strong>Subject:</strong> ${enquiry.subject}</li>
        <li><strong>Priority:</strong> ${enquiry.priority}</li>
        <li><strong>Source:</strong> ${enquiry.source}</li>
      </ul>
      <p>${enquiry.message}</p>
    `,
    text: `New enquiry ${enquiry.enquiryNumber} from ${enquiry.fullName} <${enquiry.email}>: ${enquiry.subject}`,
  });
};

export const sendEnquiryReplyEmail = async (enquiry) => {
  return sendMail({
    to: enquiry.email,
    subject: `Re: ${enquiry.subject} — ${enquiry.enquiryNumber}`,
    html: `
      <p>Hello ${enquiry.fullName},</p>
      <p>Regarding your enquiry <strong>${enquiry.enquiryNumber}</strong>
      (${enquiry.subject}):</p>
      <blockquote style="border-left:3px solid #ccc;padding-left:12px;margin:16px 0;">
        ${String(enquiry.adminReply || '').replace(/\n/g, '<br/>')}
      </blockquote>
      <p>Best regards,<br/>AppZ Makers Team</p>
    `,
    text: `Hello ${enquiry.fullName},\n\nRegarding ${enquiry.enquiryNumber}:\n\n${enquiry.adminReply}\n\n— AppZ Makers`,
  });
};

export const sendQuotationConfirmationEmail = async (quotation) => {
  const brand = await loadEmailBrand();
  const companyName = brand.companyName || 'AppZ Makers';
  const statusUrl = `${env.app.frontendUrl}/quotation/status/${quotation.quotationNumber}`;

  return sendMail({
    to: quotation.email,
    subject: `We've Received Your Quotation Request — ${quotation.quotationNumber}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 16px; color: #1e293b; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #0c2e8a 0%, #0c2e8a 100%); padding: 32px 24px; border-radius: 16px; text-align: center; color: #ffffff;">
          <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">${escapeHtml(companyName)}</h1>
          <p style="margin: 8px 0 0; font-size: 15px; color: #e2e8f0;">Quotation Request Confirmation</p>
        </div>

        <div style="padding: 28px 8px 16px;">
          <h2 style="font-size: 18px; font-weight: 700; color: #0c2e8a; margin-top: 0;">Hello ${escapeHtml(quotation.fullName)},</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            Thank you for reaching out to <strong>${escapeHtml(companyName)}</strong>! We have received your request for a project quotation and our engineering & solutions team is already reviewing your requirements.
          </p>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 24px 0;">
            <p style="margin: 0 0 12px; font-size: 13px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.5px;">Request Summary</p>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr>
                <td style="padding: 6px 0; color: #64748b; width: 140px;">Quotation Number:</td>
                <td style="padding: 6px 0; color: #0c2e8a; font-weight: 700;">${escapeHtml(quotation.quotationNumber)}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b;">Project Title:</td>
                <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(quotation.projectTitle)}</td>
              </tr>
              ${quotation.projectCategory ? `
              <tr>
                <td style="padding: 6px 0; color: #64748b;">Category:</td>
                <td style="padding: 6px 0; color: #0f172a;">${escapeHtml(quotation.projectCategory)}</td>
              </tr>` : ''}
              ${quotation.timeline ? `
              <tr>
                <td style="padding: 6px 0; color: #64748b;">Estimated Timeline:</td>
                <td style="padding: 6px 0; color: #0f172a;">${escapeHtml(quotation.timeline)}</td>
              </tr>` : ''}
              ${quotation.estimatedBudget ? `
              <tr>
                <td style="padding: 6px 0; color: #64748b;">Estimated Budget:</td>
                <td style="padding: 6px 0; color: #0f172a;">${escapeHtml(quotation.estimatedBudget)}</td>
              </tr>` : ''}
            </table>
          </div>

          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            You can track the progress and review status updates anytime through your tracking link:
          </p>

          <div style="text-align: center; margin: 28px 0;">
            <a href="${statusUrl}" style="background-color: #0c2e8a; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 15px; padding: 14px 28px; border-radius: 10px; display: inline-block; box-shadow: 0 4px 12px rgba(15, 78, 216, 0.25);">
              Track Quotation Status &rarr;
            </a>
          </div>

          <p style="font-size: 14px; line-height: 1.6; color: #64748b;">
            What happens next? One of our senior technical consultants will analyze your specifications and prepare an initial estimate or follow up to schedule a detailed discovery discussion within 24 business hours.
          </p>
        </div>

        <div style="border-top: 1px solid #e2e8f0; margin-top: 24px; padding-top: 20px; font-size: 13px; color: #94a3b8; text-align: center;">
          <p style="margin: 0 0 6px;">Need urgent assistance? Reply directly to this email or contact us at <a href="mailto:${escapeHtml(brand.contactEmail || 'info@appzmakers.com')}" style="color: #0c2e8a; text-decoration: none;">${escapeHtml(brand.contactEmail || 'info@appzmakers.com')}</a>.</p>
          <p style="margin: 0;">&copy; ${new Date().getFullYear()} ${escapeHtml(companyName)}. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `Hello ${quotation.fullName},\n\nThank you for requesting a project quotation from ${companyName}.\n\nQuotation #: ${quotation.quotationNumber}\nProject: ${quotation.projectTitle}\n\nYou can track status here: ${statusUrl}\n\nOur team is reviewing your requirements and will reach out shortly.\n\nBest regards,\n${companyName} Team`,
  });
};

export const sendQuotationAdminNotificationEmail = async (
  quotation,
  adminEmail
) => {
  if (!adminEmail) {
    logger.warn('No contact email configured for quotation admin notification');
    return { sent: false };
  }

  const statusUrl = `${env.app.frontendUrl}/admin/quotation-requests`;

  return sendMail({
    to: adminEmail,
    subject: `New Quotation Request — ${quotation.quotationNumber} (${quotation.projectTitle || 'New Quote'})`,
    html: `
      <p>A new quotation request has been submitted on the website.</p>
      <ul>
        <li><strong>Quotation #:</strong> ${escapeHtml(quotation.quotationNumber)}</li>
        <li><strong>Client Name:</strong> ${escapeHtml(quotation.fullName)}</li>
        <li><strong>Email:</strong> ${escapeHtml(quotation.email)}</li>
        <li><strong>Phone:</strong> ${escapeHtml(quotation.phone || 'N/A')}</li>
        <li><strong>Company:</strong> ${escapeHtml(quotation.companyName || 'N/A')}</li>
        <li><strong>Country / City:</strong> ${escapeHtml([quotation.country, quotation.city].filter(Boolean).join(', ') || 'N/A')}</li>
        <li><strong>Project Title:</strong> ${escapeHtml(quotation.projectTitle)}</li>
        <li><strong>Category:</strong> ${escapeHtml(quotation.projectCategory || 'General')}</li>
        <li><strong>Estimated Budget:</strong> ${escapeHtml(quotation.estimatedBudget || quotation.budget || 'Not specified')}</li>
        <li><strong>Timeline:</strong> ${escapeHtml(quotation.timeline || 'Flexible')}</li>
        <li><strong>Preferred Contact:</strong> ${escapeHtml(quotation.preferredContactMethod || 'Email')}</li>
      </ul>
      <p><strong>Project Description / Requirements:</strong></p>
      <blockquote style="border-left:3px solid #0c2e8a;padding-left:12px;margin:12px 0;color:#334155;white-space:pre-wrap;">
${escapeHtml(quotation.projectDescription || quotation.requirements || 'No description provided')}
      </blockquote>
      ${
        quotation.srsDocument
          ? `<p><strong>Attached SRS / Spec Document:</strong> <a href="${escapeHtml(absoluteUrl(quotation.srsDocument))}">${escapeHtml(quotation.srsDocument)}</a></p>`
          : ''
      }
      <p>Review in Admin Dashboard: <a href="${statusUrl}">${statusUrl}</a></p>
    `,
    text: `New quotation ${quotation.quotationNumber} from ${quotation.fullName} (${quotation.email}) for ${quotation.projectTitle}.\nPhone: ${quotation.phone}\nDescription: ${quotation.projectDescription || ''}`,
  });
};

export const sendQuotationAdminEmail = async ({
  to,
  subject,
  message,
  quotation,
}) => {
  return sendMail({
    to,
    subject,
    html: `
      <p>Hello ${quotation.fullName},</p>
      ${String(message || '').replace(/\n/g, '<br/>')}
      <hr/>
      <p style="color:#666;font-size:12px;">
        Quotation: ${quotation.quotationNumber} — ${quotation.projectTitle}
      </p>
      <p>Best regards,<br/>AppZ Makers Team</p>
    `,
    text: `Hello ${quotation.fullName},\n\n${message}\n\n— AppZ Makers (${quotation.quotationNumber})`,
  });
};

export const sendConsultationCustomerEmail = async (booking) => {
  const statusUrl = `${env.app.frontendUrl}/consultation/status/${booking.bookingNumber}`;
  const managerName = booking.manager?.managerName || 'our team';
  const countryName = booking.country?.countryName || '';

  return sendMail({
    to: booking.email,
    subject: `Consultation Confirmed — ${booking.bookingNumber}`,
    html: `
      <p>Hello ${booking.fullName},</p>
      <p>Thank you for booking a consultation with AppZ Makers.</p>
      <p>Your booking number is <strong>${booking.bookingNumber}</strong>.</p>
      <ul>
        <li><strong>Date:</strong> ${booking.preferredDate}</li>
        <li><strong>Time:</strong> ${booking.preferredTime} (${booking.customerTimezone})</li>
        <li><strong>Platform:</strong> ${booking.meetingPlatform}</li>
        <li><strong>Country:</strong> ${countryName}</li>
        <li><strong>Assigned Manager:</strong> ${managerName}</li>
        ${
          booking.meetingLink
            ? `<li><strong>Meeting Link:</strong> <a href="${booking.meetingLink}">${booking.meetingLink}</a></li>`
            : ''
        }
      </ul>
      <p>Track your booking:
        <a href="${statusUrl}">${statusUrl}</a>
      </p>
      <p>We look forward to speaking with you.</p>
    `,
    text: `Hello ${booking.fullName}, booking ${booking.bookingNumber} confirmed for ${booking.preferredDate} ${booking.preferredTime}. Track: ${statusUrl}`,
  });
};

export const sendConsultationManagerEmail = async (booking) => {
  const managerEmail =
    booking.manager?.email || booking.manager?.googleCalendarEmail;
  if (!managerEmail) {
    logger.warn(
      `No manager email for booking ${booking.bookingNumber} — skipping`
    );
    return { sent: false };
  }

  return sendMail({
    to: managerEmail,
    subject: `New Consultation Assigned — ${booking.bookingNumber}`,
    html: `
      <p>Hello ${booking.manager?.managerName || 'Manager'},</p>
      <p>A new consultation has been assigned to you.</p>
      <ul>
        <li><strong>Booking:</strong> ${booking.bookingNumber}</li>
        <li><strong>Customer:</strong> ${booking.fullName}</li>
        <li><strong>Company:</strong> ${booking.companyName || '—'}</li>
        <li><strong>Email:</strong> ${booking.email}</li>
        <li><strong>Phone:</strong> ${booking.phone}</li>
        <li><strong>Language:</strong> ${booking.preferredLanguage || '—'}</li>
        <li><strong>Platform:</strong> ${booking.meetingPlatform}</li>
        <li><strong>Date:</strong> ${booking.preferredDate}</li>
        <li><strong>Time:</strong> ${booking.preferredTime} (${booking.customerTimezone})</li>
        <li><strong>UTC:</strong> ${booking.convertedUtcTime || '—'}</li>
        <li><strong>Budget:</strong> ${booking.budget != null ? `${booking.budget} ${booking.currency}` : '—'}</li>
      </ul>
      <p><strong>Project Description:</strong></p>
      <p>${booking.projectDescription || '—'}</p>
      <p><strong>Notes:</strong> ${booking.additionalNotes || '—'}</p>
      ${
        booking.meetingLink
          ? `<p><strong>Meeting Link:</strong> <a href="${booking.meetingLink}">${booking.meetingLink}</a></p>`
          : ''
      }
    `,
    text: `New consultation ${booking.bookingNumber} assigned. Customer: ${booking.fullName} <${booking.email}>. ${booking.preferredDate} ${booking.preferredTime}`,
  });
};

export const sendConsultationAdminEmail = async ({ to, booking }) => {
  if (!to) return { sent: false };

  return sendMail({
    to,
    subject: `New Consultation Booking — ${booking.bookingNumber}`,
    html: `
      <p>A new consultation booking was submitted.</p>
      <ul>
        <li><strong>Booking:</strong> ${booking.bookingNumber}</li>
        <li><strong>Customer:</strong> ${booking.fullName}</li>
        <li><strong>Email:</strong> ${booking.email}</li>
        <li><strong>Country:</strong> ${booking.country?.countryName || booking.countryId}</li>
        <li><strong>Manager:</strong> ${booking.manager?.managerName || 'Unassigned'}</li>
        <li><strong>Date:</strong> ${booking.preferredDate} ${booking.preferredTime}</li>
        <li><strong>Status:</strong> ${booking.status}</li>
      </ul>
    `,
    text: `New consultation ${booking.bookingNumber} from ${booking.fullName}`,
  });
};

export const sendConsultationCustomEmail = async ({
  to,
  subject,
  message,
  booking,
}) => {
  return sendMail({
    to,
    subject,
    html: `
      <p>Hello ${booking.fullName},</p>
      ${String(message || '').replace(/\n/g, '<br/>')}
      <hr/>
      <p style="color:#666;font-size:12px;">
        Booking: ${booking.bookingNumber}
      </p>
      <p>Best regards,<br/>AppZ Makers Team</p>
    `,
    text: `Hello ${booking.fullName},\n\n${message}\n\n— AppZ Makers (${booking.bookingNumber})`,
  });
};

const loadEmailBrand = async () => {
  try {
    const { default: settingsService } = await import('./settingsService.js');
    return (await settingsService.getPublicSettings()) || {};
  } catch (error) {
    logger.warn('Could not load website settings for newsletter email:', error.message);
    return {};
  }
};

const buildSocialLinksHtml = (settings = {}) => {
  const links = [
    ['LinkedIn', settings.linkedin],
    ['Facebook', settings.facebook],
    ['Instagram', settings.instagram],
    ['YouTube', settings.youtube],
    ['TikTok', settings.tiktok],
    ['X', settings.x],
    ['GitHub', settings.github],
  ].filter(([, url]) => url);

  if (!links.length) return '';

  return `<p style="margin:12px 0 0;">
    ${links
      .map(
        ([label, url]) =>
          `<a href="${escapeHtml(url)}" style="color:#0f766e;margin-right:12px;text-decoration:none;">${escapeHtml(label)}</a>`
      )
      .join('')}
  </p>`;
};

const buildContactHtml = (settings = {}) => {
  const parts = [
    settings.contactEmail,
    settings.supportEmail && settings.supportEmail !== settings.contactEmail
      ? settings.supportEmail
      : null,
    settings.phoneNumber,
  ].filter(Boolean);

  return parts.length
    ? `<p style="margin:8px 0 0;color:#64748b;">${parts.map(escapeHtml).join(' · ')}</p>`
    : '';
};

export const buildNewsletterWrapper = ({
  messageHtml,
  unsubscribeUrl,
  settings = {},
} = {}) => {
  const companyName = settings.companyName || 'AppZ Makers';
  const website = settings.website || env.app.frontendUrl;
  const logoUrl = absoluteUrl(settings.companyLogo);
  const logoHtml = logoUrl
    ? `<img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(companyName)}" style="max-height:48px;margin-bottom:8px;" />`
    : '';

  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:24px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;max-width:600px;width:100%;">
        <tr>
          <td style="padding:28px 32px;background:#0c2e8a;text-align:center;">
            ${logoHtml}
            <div style="color:#ffffff;font-size:20px;font-weight:bold;">${escapeHtml(companyName)}</div>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;color:#1e293b;font-size:15px;line-height:1.7;">
            <p style="margin-top:0;">Hello,</p>
            ${messageHtml || ''}
            <p>Thank you for staying connected with us.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:24px 32px;background:#f8fafc;font-size:13px;color:#64748b;">
            <strong style="color:#0f172a;">${escapeHtml(companyName)}</strong>
            ${
              website
                ? `<p style="margin:8px 0 0;"><a href="${escapeHtml(website)}" style="color:#0f766e;text-decoration:none;">${escapeHtml(website)}</a></p>`
                : ''
            }
            ${buildContactHtml(settings)}
            ${buildSocialLinksHtml(settings)}
            ${
              unsubscribeUrl
                ? `<p style="margin:16px 0 0;"><a href="${escapeHtml(unsubscribeUrl)}" style="color:#64748b;">Unsubscribe</a></p>`
                : ''
            }
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
};

export const sendEmail = sendMail;

export const sendNewsletterEmail = async ({
  to,
  subject,
  message,
  htmlContent,
  unsubscribeUrl,
}) => {
  const settings = await loadEmailBrand();
  const messageHtml = htmlContent || `<p>${plainTextToHtml(message)}</p>`;
  const html = buildNewsletterWrapper({
    messageHtml,
    unsubscribeUrl,
    settings,
  });
  const companyName = settings.companyName || 'AppZ Makers';

  return sendMail({
    to,
    subject,
    html,
    text: `${message || String(htmlContent || '').replace(/<[^>]*>/g, '')}\n\nThank you for staying connected with us.\n\n${companyName}\nUnsubscribe: ${unsubscribeUrl || ''}`,
  });
};

export const sendNewsletterVerificationEmail = async (subscriber) => {
  const verifyUrl = `${env.app.frontendUrl}/newsletter/verify?token=${subscriber.verificationToken}`;

  return sendMail({
    to: subscriber.email,
    subject: 'Confirm your AppZ Makers newsletter subscription',
    html: `
      <p>Hello ${subscriber.fullName || 'there'},</p>
      <p>Please confirm your newsletter subscription by clicking the link below:</p>
      <p><a href="${verifyUrl}">${verifyUrl}</a></p>
      <p>If you did not subscribe, you can ignore this email.</p>
    `,
    text: `Confirm your newsletter subscription: ${verifyUrl}`,
  });
};

export const sendNewsletterWelcomeEmail = async (subscriber) => {
  const unsubscribeUrl = `${env.app.apiUrl}/api/newsletter/unsubscribe?token=${subscriber.verificationToken}`;

  return sendNewsletterEmail({
    to: subscriber.email,
    subject: `Welcome to the ${(await loadEmailBrand()).companyName || 'AppZ Makers'} newsletter`,
    message:
      'Thank you for subscribing to our newsletter. You will now receive the latest updates, insights, and news from our team.',
    unsubscribeUrl,
  });
};

export const sendNewsletterConfirmationEmail = async (subscriber) =>
  sendNewsletterWelcomeEmail(subscriber);

export const sendNewsletterUnsubscribeEmail = async (subscriber) => {
  return sendMail({
    to: subscriber.email,
    subject: 'You have been unsubscribed — AppZ Makers',
    html: `
      <p>Hello ${subscriber.fullName || 'there'},</p>
      <p>You have been unsubscribed from the AppZ Makers newsletter.</p>
      <p>We are sorry to see you go. You can subscribe again anytime from our website.</p>
    `,
    text: 'You have been unsubscribed from the AppZ Makers newsletter.',
  });
};

export const sendNewsletterCampaignEmail = async ({
  to,
  subject,
  htmlContent,
  unsubscribeUrl,
  openPixelUrl,
}) => {
  const settings = await loadEmailBrand();
  const wrapped = buildNewsletterWrapper({
    messageHtml: htmlContent,
    unsubscribeUrl,
    settings,
  });
  const pixel = openPixelUrl
    ? `<img src="${escapeHtml(openPixelUrl)}" width="1" height="1" alt="" style="display:none;" />`
    : '';

  return sendMail({
    to,
    subject,
    html: `${wrapped}${pixel}`,
    text: `${String(htmlContent).replace(/<[^>]*>/g, '')}\n\nUnsubscribe: ${unsubscribeUrl || ''}`,
  });
};

const productOtpPurposeLabel = (purpose) => {
  if (purpose === 'product_book_demo') return 'Book Demo';
  if (purpose === 'product_order') return 'Order Product';
  if (purpose === 'admin_change_email') return 'Admin Email Change';
  if (purpose === 'admin_change_password') return 'Admin Password Change';
  if (purpose === 'admin_forgot_password') return 'Admin Password Reset';
  return 'Account verification';
};

export const sendProductRequestOtpEmail = async ({ email, otp, purpose }) => {
  const brand = await loadEmailBrand();
  const companyName = brand.companyName || 'AppZ Makers';
  const label = productOtpPurposeLabel(purpose);

  return sendMail({
    to: email,
    subject: `${otp} is your ${companyName} verification code`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 24px 16px; color: #1e293b; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #0c2e8a 0%, #0c2e8a 100%); padding: 28px 24px; border-radius: 16px; text-align: center; color: #ffffff;">
          <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">${escapeHtml(companyName)}</h1>
          <p style="margin: 6px 0 0; font-size: 14px; color: #e2e8f0;">Email Verification</p>
        </div>

        <div style="padding: 24px 8px 12px; text-align: center;">
          <h2 style="font-size: 18px; font-weight: 700; color: #0c2e8a; margin-top: 0;">Verify your email address</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #475569; margin: 8px 0 24px;">
            Please enter the 6-digit verification code below to verify your email and complete your <strong>${escapeHtml(label)}</strong> request:
          </p>

          <div style="display: inline-block; background-color: #f1f5f9; border: 2px dashed #0c2e8a; border-radius: 14px; padding: 16px 36px; margin: 0 auto;">
            <span style="font-family: Consolas, monospace; font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #0c2e8a;">${escapeHtml(otp)}</span>
          </div>

          <p style="font-size: 13px; color: #94a3b8; margin: 20px 0 0;">
            This verification code is valid for <strong>5 minutes</strong>. Never share this code with anyone.
          </p>
        </div>

        <div style="border-top: 1px solid #e2e8f0; margin-top: 24px; padding-top: 18px; font-size: 12px; color: #94a3b8; text-align: center;">
          <p style="margin: 0 0 4px;">If you did not request a ${escapeHtml(label).toLowerCase()}, you can safely ignore this email.</p>
          <p style="margin: 0;">&copy; ${new Date().getFullYear()} ${escapeHtml(companyName)}. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `Your ${companyName} verification code for ${label} is: ${otp}\n\nThis code will expire in 5 minutes.\nIf you did not request this, please ignore this email.`,
  });
};

const productRequestTypeLabel = (type) =>
  type === 'book_demo' ? 'Book Demo' : 'Order Product';

export const sendProductRequestConfirmationEmail = async (request) => {
  const brand = await loadEmailBrand();
  const companyName = brand.companyName || 'AppZ Makers';
  const label = productRequestTypeLabel(request.requestType);
  const productName = request.product?.title || request.product?.name || 'Product';

  return sendMail({
    to: request.email,
    subject: `We've Received Your ${label} Request — ${request.requestNumber}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px 16px; color: #1e293b; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #0c2e8a 0%, #0c2e8a 100%); padding: 32px 24px; border-radius: 16px; text-align: center; color: #ffffff;">
          <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">${escapeHtml(companyName)}</h1>
          <p style="margin: 8px 0 0; font-size: 15px; color: #e2e8f0;">${escapeHtml(label)} Confirmation</p>
        </div>

        <div style="padding: 28px 8px 16px;">
          <h2 style="font-size: 18px; font-weight: 700; color: #0c2e8a; margin-top: 0;">Hello ${escapeHtml(request.fullName)},</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            Thank you for your interest in <strong>${escapeHtml(productName)}</strong>! We have received your request for a <strong>${escapeHtml(label)}</strong>.
          </p>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 24px 0;">
            <p style="margin: 0 0 12px; font-size: 13px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.5px;">Request Details</p>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr>
                <td style="padding: 6px 0; color: #64748b; width: 140px;">Reference Number:</td>
                <td style="padding: 6px 0; color: #0c2e8a; font-weight: 700;">${escapeHtml(request.requestNumber)}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b;">Requested Product:</td>
                <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(productName)}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b;">Request Type:</td>
                <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(label)}</td>
              </tr>
              ${request.companyDetails ? `
              <tr>
                <td style="padding: 6px 0; color: #64748b;">Company / Organization:</td>
                <td style="padding: 6px 0; color: #0f172a;">${escapeHtml(request.companyDetails)}</td>
              </tr>` : ''}
              ${request.country ? `
              <tr>
                <td style="padding: 6px 0; color: #64748b;">Country:</td>
                <td style="padding: 6px 0; color: #0f172a;">${escapeHtml(request.country)}</td>
              </tr>` : ''}
            </table>
          </div>

          <div style="background-color: #eff6ff; border-left: 4px solid #0c2e8a; padding: 14px 18px; border-radius: 8px; margin: 24px 0;">
            <p style="margin: 0; font-size: 14px; color: #1e40af; line-height: 1.5;">
              <strong>What's Next?</strong> A product specialist will connect with you via email or phone to arrange a convenient live walkthrough and answer any technical questions.
            </p>
          </div>

          <p style="font-size: 14px; line-height: 1.6; color: #64748b;">
            Please note: No payment was charged for this request.
          </p>
        </div>

        <div style="border-top: 1px solid #e2e8f0; margin-top: 24px; padding-top: 20px; font-size: 13px; color: #94a3b8; text-align: center;">
          <p style="margin: 0 0 6px;">Questions? Reach out to us at <a href="mailto:${escapeHtml(brand.contactEmail || 'info@appzmakers.com')}" style="color: #0c2e8a; text-decoration: none;">${escapeHtml(brand.contactEmail || 'info@appzmakers.com')}</a>.</p>
          <p style="margin: 0;">&copy; ${new Date().getFullYear()} ${escapeHtml(companyName)}. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `Hello ${request.fullName},\n\nThank you for requesting a ${label} for ${productName} from ${companyName}.\n\nReference #: ${request.requestNumber}\nProduct: ${productName}\n\nA product specialist will contact you shortly to schedule the session.\n\nBest regards,\n${companyName} Team`,
  });
};

export const sendProductRequestAdminNotificationEmail = async (
  request,
  adminEmail
) => {
  if (!adminEmail) {
    logger.warn('No admin email configured for product request notification');
    return { sent: false };
  }

  const label = productRequestTypeLabel(request.requestType);
  const productName = request.product?.title || request.product?.name || 'Product';
  const countryName = request.country || '';

  return sendMail({
    to: adminEmail,
    subject: `New ${label} — ${request.requestNumber}`,
    html: `
      <p><strong>${escapeHtml(label)}</strong> — ${escapeHtml(request.requestNumber)}</p>
      <ul>
        <li>Product: ${escapeHtml(productName)}</li>
        <li>Name: ${escapeHtml(request.fullName)}</li>
        <li>Email: ${escapeHtml(request.email)}</li>
        <li>Phone: ${escapeHtml(request.phone)}</li>
        <li>Country: ${escapeHtml(countryName)}</li>
      </ul>
    `,
    text: `${label} ${request.requestNumber} — ${request.fullName} (${productName})`,
  });
};

export const sendEventRegistrationConfirmationEmail = async ({
  registration,
  event,
}) => {
  const eventDate = event.startDate
    ? new Date(event.startDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'TBD';
  const eventTime = event.startDate
    ? new Date(event.startDate).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'TBD';
  const endTime = event.endDate
    ? new Date(event.endDate).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';
  const timeRange = endTime ? `${eventTime} – ${endTime}` : eventTime;
  const venue = [event.venueName, event.city, event.country]
    .filter(Boolean)
    .join(', ') || 'Online';
  const mode = event.mode
    ? event.mode.charAt(0).toUpperCase() + event.mode.slice(1)
    : '';

  return sendMail({
    to: registration.email,
    subject: `Registration Confirmed – ${event.title}`,
    html: `
      <p>Hello ${escapeHtml(registration.fullName)},</p>
      <p>Your registration for <strong>${escapeHtml(event.title)}</strong> has been successfully confirmed.</p>
      <p><strong>Event Details:</strong></p>
      <ul>
        <li><strong>Event:</strong> ${escapeHtml(event.title)}</li>
        <li><strong>Date:</strong> ${escapeHtml(eventDate)}</li>
        <li><strong>Time:</strong> ${escapeHtml(timeRange)}</li>
        <li><strong>Mode:</strong> ${escapeHtml(mode)}</li>
        <li><strong>Venue:</strong> ${escapeHtml(venue)}</li>
        ${registration.company ? `<li><strong>Company:</strong> ${escapeHtml(registration.company)}</li>` : ''}
      </ul>
      <p>We look forward to seeing you there!</p>
      <p>Best regards,<br/>AppZ Makers Team</p>
    `,
    text: `Hello ${registration.fullName},\n\nYour registration for ${event.title} has been confirmed.\n\nEvent: ${event.title}\nDate: ${eventDate}\nTime: ${timeRange}\nMode: ${mode}\nVenue: ${venue}\n\nWe look forward to seeing you there!\n\nBest regards,\nAppZ Makers Team`,
  });
};

export default {
  sendPasswordResetEmail,
  sendApplicationSubmittedEmail,
  sendApplicationShortlistedEmail,
  sendInterviewScheduledEmail,
  sendOfferSentEmail,
  sendApplicationRejectedEmail,
  sendApplicationHiredEmail,
  sendEnquiryConfirmationEmail,
  sendEnquiryAdminNotificationEmail,
  sendEnquiryReplyEmail,
  sendQuotationConfirmationEmail,
  sendQuotationAdminNotificationEmail,
  sendQuotationAdminEmail,
  sendConsultationCustomerEmail,
  sendConsultationManagerEmail,
  sendConsultationAdminEmail,
  sendConsultationCustomEmail,
  sendEmail,
  sendNewsletterEmail,
  sendNewsletterConfirmationEmail,
  sendNewsletterVerificationEmail,
  sendNewsletterWelcomeEmail,
  sendNewsletterUnsubscribeEmail,
  sendNewsletterCampaignEmail,
  sendEventRegistrationConfirmationEmail,
  sendProductRequestOtpEmail,
  sendProductRequestConfirmationEmail,
  sendProductRequestAdminNotificationEmail,
};
