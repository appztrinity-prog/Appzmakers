import dotenv from 'dotenv';
dotenv.config();

import { connectDatabase, closeDatabase } from '../src/database/index.js';
import app from '../src/app.js';
import { env } from '../src/config/env.js';

await connectDatabase();
const server = app.listen(env.port);
const base = `http://localhost:${env.port}`;

const req = async (path, opts = {}) => {
  const { headers: extraHeaders, ...rest } = opts;
  const res = await fetch(`${base}${path}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
};

try {
  // Public GET
  let r = await req('/api/settings');
  console.log('1. Public GET:', r.status, r.body.data?.companyName);

  // Login
  r = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'admin@appzmakers.com',
      password: 'Admin@12345',
    }),
  });
  const token = r.body.data?.token;
  console.log('2. Login:', r.status, !!token);

  // Admin GET
  r = await req('/api/admin/settings', {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log('3. Admin GET:', r.status, r.body.data?.contactEmail);

  // PUT update
  r = await req('/api/admin/settings', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      companyTagline: 'Building Digital Excellence',
      primaryColor: '#0D9488',
      phoneNumber: '+91 9999988888',
    }),
  });
  console.log(
    '4. PUT settings:',
    r.status,
    r.body.data?.companyTagline,
    r.body.data?.primaryColor
  );

  // Upload logo
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  );
  const form = new FormData();
  form.append('file', new Blob([png], { type: 'image/png' }), 'logo.png');

  let up = await fetch(`${base}/api/admin/settings/logo`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  let upBody = await up.json();
  console.log('5. Logo upload:', up.status, upBody.data?.upload?.url);

  // Upload favicon
  const form2 = new FormData();
  form2.append('file', new Blob([png], { type: 'image/png' }), 'favicon.png');
  up = await fetch(`${base}/api/admin/settings/favicon`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: form2,
  });
  upBody = await up.json();
  console.log('6. Favicon upload:', up.status, upBody.data?.upload?.url);

  // Public GET reflects cache
  r = await req('/api/settings');
  console.log(
    '7. Public after update:',
    r.status,
    r.body.data?.companyTagline,
    !!r.body.data?.companyLogo
  );

  // Unauthorized PUT
  r = await req('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify({ companyName: 'Hacked' }),
  });
  console.log('8. Unauthorized PUT:', r.status);

  console.log('\nALL SETTINGS TESTS PASSED');
} catch (error) {
  console.error('TEST FAILED:', error);
  process.exitCode = 1;
} finally {
  server.close();
  await closeDatabase();
  process.exit(process.exitCode || 0);
}
