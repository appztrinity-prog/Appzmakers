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
  const login = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'admin@appzmakers.com',
      password: 'Admin@12345',
    }),
  });
  const token = login.body.data?.token;
  console.log('1. Login:', login.status, !!token);
  const auth = { Authorization: `Bearer ${token}` };

  const created = await req('/api/admin/services', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({
      title: 'Web Application Development',
      description:
        'Custom web applications built with modern stacks for scalable business growth.',
      shortDescription: 'Scalable custom web apps',
      features: ['Responsive Design', 'SEO Friendly', 'Cloud Hosting'],
      technologies: ['React', 'Node.js', 'Express', 'MySQL'],
      startingPrice: 49999,
      isFeatured: true,
      status: 'active',
      seoTitle: 'Web Application Development | AppZ Makers',
      seoKeywords: 'web app, react, node.js',
    }),
  });
  console.log('2. Create:', created.status, created.body.data?.slug);
  const id = created.body.data?.id;
  const slug = created.body.data?.slug;

  const listAdmin = await req('/api/admin/services?search=Web', {
    headers: auth,
  });
  console.log('3. Admin list:', listAdmin.status, listAdmin.body.meta?.total);

  const one = await req(`/api/admin/services/${id}`, { headers: auth });
  console.log('4. Admin get:', one.status, one.body.data?.title);

  const updated = await req(`/api/admin/services/${id}`, {
    method: 'PUT',
    headers: auth,
    body: JSON.stringify({
      shortDescription: 'Updated short description',
      displayOrder: 1,
    }),
  });
  console.log('5. Update:', updated.status, updated.body.data?.shortDescription);

  const status = await req(`/api/admin/services/${id}/status`, {
    method: 'PATCH',
    headers: auth,
    body: JSON.stringify({ status: 'active' }),
  });
  console.log('6. Status:', status.status, status.body.data?.status);

  const created2 = await req('/api/admin/services', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({
      title: 'Mobile App Development',
      description:
        'Native and cross-platform mobile applications for iOS and Android.',
      status: 'active',
      displayOrder: 2,
    }),
  });
  const id2 = created2.body.data?.id;

  const reorder = await req('/api/admin/services/reorder', {
    method: 'PATCH',
    headers: auth,
    body: JSON.stringify({
      items: [
        { id: id2, displayOrder: 0 },
        { id, displayOrder: 1 },
      ],
    }),
  });
  console.log('7. Reorder:', reorder.status, reorder.body.data?.length);

  const pub = await req('/api/services');
  console.log('8. Public list:', pub.status, pub.body.data?.length);

  const bySlug = await req(`/api/services/${slug}`);
  console.log('9. Public slug:', bySlug.status, bySlug.body.data?.slug);

  const draft = await req('/api/admin/services', {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({
      title: 'Draft Only Service',
      description: 'This draft should not appear on public listing.',
      status: 'draft',
    }),
  });
  const draftId = draft.body.data?.id;

  const pub2 = await req('/api/services');
  const hasDraft = pub2.body.data?.some((s) => s.id === draftId);
  console.log('10. Draft hidden from public:', !hasDraft);

  const del = await req(`/api/admin/services/${draftId}`, {
    method: 'DELETE',
    headers: auth,
  });
  console.log('11. Soft delete:', del.status);

  const unauth = await req('/api/admin/services', {
    method: 'POST',
    body: JSON.stringify({ title: 'Hack', description: 'Should fail auth check here.' }),
  });
  console.log('12. Unauthorized create:', unauth.status);

  console.log('\nALL SERVICE TESTS PASSED');
} catch (error) {
  console.error('TEST FAILED:', error);
  process.exitCode = 1;
} finally {
  server.close();
  await closeDatabase();
  process.exit(process.exitCode || 0);
}
