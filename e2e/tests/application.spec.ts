import { expect, test } from '@playwright/test';

test('serves the login page from the frontend container', async ({ page }) => {
  await page.goto('/login');

  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeVisible();
});

test('proxies API readiness through the frontend to PostgreSQL', async ({ page }) => {
  await page.goto('/login');

  const readiness = await page.evaluate(async () => {
    const response = await fetch('/api/health/ready');
    return {
      status: response.status,
      body: await response.json(),
    };
  });

  expect(readiness.status).toBe(200);
  expect(readiness.body.ready).toBe(true);
  expect(readiness.body.checks.db.ok).toBe(true);
});

test('requires authentication for protected API routes', async ({ request }) => {
  const profile = await request.get('/api/auth/me');
  expect(profile.status()).toBe(401);

  const projects = await request.get('/api/projects');
  expect(projects.status()).toBe(401);
});

test('serves the public authentication routes through the SPA', async ({ page }) => {
  for (const route of ['/login', '/register', '/forgot-password']) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
  }
});

test('registers, logs in and accesses the protected profile', async ({ request }) => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `docker-e2e-${suffix}@example.com`;
  const password = 'DockerE2E123!';

  const registration = await request.post('/api/auth/register', {
    data: {
      name: 'Docker E2E',
      email,
      password,
      institution: 'Test Container',
    },
  });

  expect(registration.status()).toBe(201);
  expect((await registration.json()).user.email).toBe(email);

  const invalidLogin = await request.post('/api/auth/login', {
    data: { email, password: 'wrong-password' },
  });
  expect(invalidLogin.status()).toBe(401);

  const login = await request.post('/api/auth/login', {
    data: { email, password },
  });
  expect(login.status()).toBe(200);

  const loginBody = await login.json();
  expect(loginBody.token).toBeTruthy();
  expect(loginBody.user.email).toBe(email);

  const profile = await request.get('/api/auth/me', {
    headers: { Authorization: `Bearer ${loginBody.token}` },
  });
  expect(profile.status()).toBe(200);

  const profileBody = await profile.json();
  expect(profileBody.email).toBe(email);
  expect(profileBody.name).toBe('Docker E2E');
});

test('creates, updates, reads and deletes a project', async ({ request }) => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `docker-project-${suffix}@example.com`;
  const password = 'DockerE2E123!';

  const registration = await request.post('/api/auth/register', {
    data: { name: 'Docker Project Test', email, password },
  });
  expect(registration.status()).toBe(201);

  const login = await request.post('/api/auth/login', {
    data: { email, password },
  });
  expect(login.status()).toBe(200);
  const token = (await login.json()).token;
  const headers = { Authorization: `Bearer ${token}` };

  let projectId = '';
  try {
    const creation = await request.post('/api/projects', {
      headers,
      data: {
        title: 'Projet Docker E2E',
        description: 'Créé par la suite Playwright Docker',
        tags: ['docker', 'e2e'],
      },
    });
    expect(creation.status()).toBe(201);

    const created = await creation.json();
    projectId = created.data.id;
    expect(projectId).toBeTruthy();

    const update = await request.put(`/api/projects/${projectId}`, {
      headers,
      data: {
        title: 'Projet Docker E2E mis à jour',
        description: 'Description mise à jour',
      },
    });
    expect(update.status()).toBe(200);
    expect((await update.json()).data.description).toBe('Description mise à jour');

    const read = await request.get(`/api/projects/${projectId}`, { headers });
    expect(read.status()).toBe(200);
    expect((await read.json()).data.title).toBe('Projet Docker E2E mis à jour');

    const list = await request.get('/api/projects', { headers });
    expect(list.status()).toBe(200);
    const listBody = await list.json();
    expect(listBody.data.some((project: { id: string }) => project.id === projectId)).toBe(true);
  } finally {
    if (projectId) {
      await request.delete(`/api/projects/${projectId}`, { headers });
    }
  }

  const deleted = await request.get(`/api/projects/${projectId}`, { headers });
  expect(deleted.status()).toBe(404);
});
