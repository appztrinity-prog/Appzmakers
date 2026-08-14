import newsletterService from '../services/newsletterService.js';
import campaignService from '../services/campaignService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
  userAgent: req.get('user-agent'),
});

export const subscribe = asyncHandler(async (req, res) => {
  const data = await newsletterService.subscribe(req.body, requestMeta(req));
  return successResponse(res, {
    message: data.message || 'Thank you for subscribing to our newsletter!',
    statusCode: data.reactivated ? HTTP_STATUS.OK : HTTP_STATUS.CREATED,
    data,
  });
});

export const verify = asyncHandler(async (req, res) => {
  const data = await newsletterService.verify(
    req.body.token,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Subscription verified successfully',
    data,
  });
});

export const unsubscribe = asyncHandler(async (req, res) => {
  const data = await newsletterService.unsubscribe(
    req.body,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Unsubscribed successfully',
    data,
  });
});

const unsubscribePage = ({ success, title, message }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
</head>
<body style="margin:0;font-family:Arial,Helvetica,sans-serif;background:#f4f6fb;color:#0f172a;">
  <div style="max-width:520px;margin:80px auto;padding:32px;background:#fff;border-radius:16px;text-align:center;box-shadow:0 10px 30px rgba(15,23,42,0.08);">
    <h1 style="margin:0 0 12px;font-size:24px;">${title}</h1>
    <p style="margin:0;color:#64748b;line-height:1.6;">${message}</p>
  </div>
</body>
</html>`;

export const unsubscribeByQuery = asyncHandler(async (req, res) => {
  try {
    await newsletterService.unsubscribe(
      { token: req.query.token },
      requestMeta(req)
    );
    if (req.accepts('html') && !String(req.headers.accept || '').includes('application/json')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(
        unsubscribePage({
          success: true,
          title: 'Unsubscribed',
          message:
            'You have been unsubscribed from our newsletter. You will no longer receive these emails.',
        })
      );
    }
    return successResponse(res, {
      message: 'Unsubscribed successfully',
    });
  } catch (error) {
    if (req.accepts('html') && !String(req.headers.accept || '').includes('application/json')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(error.statusCode || 400).send(
        unsubscribePage({
          success: false,
          title: 'Unsubscribe failed',
          message: 'This unsubscribe link is invalid or has expired.',
        })
      );
    }
    throw error;
  }
});

export const getSubscribers = asyncHandler(async (req, res) => {
  const result = await newsletterService.getSubscribers(req.query);
  return successResponse(res, {
    message: 'Subscribers retrieved successfully',
    data: result.subscribers,
    meta: result.meta,
  });
});

export const getSubscriber = asyncHandler(async (req, res) => {
  const data = await newsletterService.getSubscriberById(req.params.id);
  return successResponse(res, {
    message: 'Subscriber retrieved successfully',
    data,
  });
});

export const deleteSubscriber = asyncHandler(async (req, res) => {
  const data = await newsletterService.deleteSubscriber(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const exportSubscribers = asyncHandler(async (req, res) => {
  const file = await newsletterService.exportSubscribers(req.query);
  res.setHeader('Content-Type', file.contentType);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${file.filename}"`
  );
  return res.status(200).send(file.body);
});

export const getNewsletterDashboard = asyncHandler(async (req, res) => {
  const data = await newsletterService.getDashboard();
  return successResponse(res, {
    message: 'Newsletter dashboard retrieved successfully',
    data,
  });
});

export const getNewsletterStats = asyncHandler(async (req, res) => {
  const data = await newsletterService.getStats();
  return successResponse(res, {
    message: 'Newsletter stats retrieved successfully',
    data,
  });
});

export const unsubscribeSubscriber = asyncHandler(async (req, res) => {
  const data = await newsletterService.unsubscribeById(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Subscriber unsubscribed successfully',
    data,
  });
});

export const sendNewsletter = asyncHandler(async (req, res) => {
  const data = await newsletterService.sendNewsletter(
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: data.message || 'Newsletter sent successfully',
    data,
  });
});

export const trackOpen = asyncHandler(async (req, res) => {
  await campaignService.trackOpen(req.params.historyId);
  const pixel = Buffer.from(
    'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    'base64'
  );
  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.status(200).send(pixel);
});

export const trackClick = asyncHandler(async (req, res) => {
  await campaignService.trackClick(req.params.historyId);
  const redirect = req.query.url || envFallbackFrontend();
  return res.redirect(302, redirect);
});

const envFallbackFrontend = () => {
  return process.env.FRONTEND_URL || 'http://localhost:3000';
};

export default {
  subscribe,
  verify,
  unsubscribe,
  unsubscribeByQuery,
  getSubscribers,
  getSubscriber,
  deleteSubscriber,
  unsubscribeSubscriber,
  exportSubscribers,
  getNewsletterDashboard,
  getNewsletterStats,
  sendNewsletter,
  trackOpen,
  trackClick,
};
