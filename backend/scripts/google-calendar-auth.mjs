/**
 * One-time Google Calendar OAuth helper.
 * Generates GOOGLE_REFRESH_TOKEN for server-side calendar sync.
 *
 * 1. In Google Cloud Console → APIs & Services → Credentials → your OAuth client:
 *    Add authorized redirect URI: http://127.0.0.1:3333/oauth2callback
 * 2. Enable Google Calendar API.
 * 3. From backend/: npm run google:auth
 * 4. Sign in with the company Google account and allow Calendar access.
 * 5. Copy the printed refresh token into backend/.env as GOOGLE_REFRESH_TOKEN
 * 6. Restart the backend.
 */
import http from 'http';
import { google } from 'googleapis';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = 3333;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/oauth2callback`;
const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events',
];

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

if (!clientId || !clientSecret) {
  console.error('GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set in backend/.env first.');
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, REDIRECT_URI);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  prompt: 'consent',
  scope: SCOPES,
});

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    if (url.pathname !== '/oauth2callback') {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const code = url.searchParams.get('code');
    if (!code) {
      res.writeHead(400);
      res.end('Missing authorization code');
      return;
    }

    const { tokens } = await oauth2Client.getToken(code);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(
      '<h2>Google Calendar connected</h2><p>You can close this tab and return to the terminal.</p>'
    );

    console.log('\n=== Google Calendar OAuth success ===\n');
    if (!tokens.refresh_token) {
      console.log(
        'No refresh token returned. Revoke app access at https://myaccount.google.com/permissions then run this script again with prompt=consent.\n'
      );
    } else {
      console.log('Add this to backend/.env:\n');
      console.log(`GOOGLE_REDIRECT_URI=${REDIRECT_URI}`);
      console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
      console.log(`GOOGLE_CALENDAR_ID=primary`);
      console.log(`BUSINESS_TIMEZONE=Asia/Colombo\n`);
    }
  } catch (err) {
    console.error('OAuth failed:', err.message);
    res.writeHead(500);
    res.end('OAuth failed. Check the terminal.');
  } finally {
    server.close();
    setTimeout(() => process.exit(0), 300);
  }
});

server.listen(PORT, () => {
  console.log('\nGoogle Calendar auth helper');
  console.log(`Redirect URI (must match Google Cloud Console): ${REDIRECT_URI}`);
  console.log('\nOpen this URL in your browser:\n');
  console.log(authUrl);
  console.log('\nWaiting for Google callback...\n');
});
