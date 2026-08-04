import dotenv from 'dotenv';
dotenv.config();

import { connectDatabase, closeDatabase } from '../src/database/index.js';
import app from '../src/app.js';
import { env } from '../src/config/env.js';

await connectDatabase();

const server = app.listen(env.port);
const base = `http://localhost:${env.port}`;

try {
  const loginRes = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@appzmakers.com',
      password: 'Admin@12345',
    }),
  });
  const loginBody = await loginRes.json();
  const token = loginBody.data?.token;
  console.log('1. Login:', loginRes.status, !!token);

  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  );

  const form = new FormData();
  form.append('file', new Blob([png], { type: 'image/png' }), 'test.png');
  form.append('folder', 'services');
  form.append('prefix', 'service');

  const up = await fetch(`${base}/api/upload/image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const upBody = await up.json();
  console.log('2. Upload image:', up.status);
  console.log(JSON.stringify(upBody, null, 2));

  if (upBody.data?.url) {
    const staticRes = await fetch(`${base}${upBody.data.url}`);
    console.log(
      '3. Static GET:',
      staticRes.status,
      staticRes.headers.get('content-type')
    );

    const apiGet = await fetch(
      `${base}/api/uploads/services/${upBody.data.fileName}`
    );
    console.log('4. API GET:', apiGet.status);

    const del = await fetch(
      `${base}/api/upload/services/${upBody.data.fileName}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    const delBody = await del.json();
    console.log('5. Delete:', del.status, delBody.message);
  }

  const noAuth = await fetch(`${base}/api/upload/image`, {
    method: 'POST',
    body: form,
  });
  console.log('6. No auth:', noAuth.status);

  const empty = new FormData();
  empty.append('folder', 'blogs');
  const noFile = await fetch(`${base}/api/upload/image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: empty,
  });
  const noFileBody = await noFile.json();
  console.log('7. No file:', noFile.status, noFileBody.message);

  console.log('\nALL UPLOAD TESTS COMPLETE');
} catch (error) {
  console.error('TEST FAILED:', error);
  process.exitCode = 1;
} finally {
  server.close();
  await closeDatabase();
  process.exit(process.exitCode || 0);
}
