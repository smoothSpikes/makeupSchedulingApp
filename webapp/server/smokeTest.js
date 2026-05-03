const http = require('http');

const base = { hostname: 'localhost', port: 3001 };

function request(method, path, body, token) {
  return new Promise((resolve) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (data) headers['Content-Length'] = Buffer.byteLength(data);
    if (token) headers.Authorization = `Bearer ${token}`;

    const req = http.request({ ...base, method, path, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => {
        raw += chunk;
      });
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = JSON.parse(raw);
        } catch (_) {
          parsed = null;
        }
        resolve({ status: res.statusCode, body: parsed, raw });
      });
    });

    req.on('error', (error) => resolve({ status: 0, error: error.message }));
    if (data) req.write(data);
    req.end();
  });
}

async function login(email, password) {
  return request('POST', '/api/auth/login', { email, password });
}

async function main() {
  const checks = [];

  const student1 = await login('a.dehhaoui@aui.ma', 'dehhaoui+123');
  const student2 = await login('a.elamlaoui@aui.ma', 'elamlaoui+123');
  const instructor = await login('n.assem@aui.ma', 'assem+123');
  const admin = await login('f.alami@aui.ma', 'alami+123');

  checks.push(['login student1', student1.status]);
  checks.push(['login student2', student2.status]);
  checks.push(['login instructor', instructor.status]);
  checks.push(['login admin', admin.status]);

  const studentToken = student1.body?.token;
  const student2Token = student2.body?.token;
  const instructorToken = instructor.body?.token;
  const adminToken = admin.body?.token;

  const me = await request('GET', '/api/auth/me', null, instructorToken);
  checks.push(['auth me instructor', me.status]);

  const approvedSessions = await request('GET', '/api/sessions?status=APPROVED', null, instructorToken);
  checks.push(['list approved sessions', approvedSessions.status, approvedSessions.body?.sessions?.length ?? 0]);

  const studentCreate = await request(
    'POST',
    '/api/sessions',
    {
      section_id: 1002,
      delivery_mode_id: 2,
      meeting_link: 'https://meet.test/blocked',
      start_datetime: '2026-05-03 10:00:00',
      end_datetime: '2026-05-03 11:00:00',
    },
    studentToken
  );
  checks.push(['student create blocked', studentCreate.status]);

  const instructorCreate = await request(
    'POST',
    '/api/sessions',
    {
      section_id: 1002,
      delivery_mode_id: 2,
      meeting_link: 'https://meet.test/new',
      start_datetime: '2026-05-03 12:00:00',
      end_datetime: '2026-05-03 13:00:00',
    },
    instructorToken
  );
  checks.push(['instructor create', instructorCreate.status]);

  const newSessionId = instructorCreate.body?.session?.makeup_session_id;
  if (newSessionId) {
    const approve = await request(
      'PATCH',
      `/api/sessions/${newSessionId}/approve`,
      { decision: 'APPROVED', decision_comment: 'smoke test approval' },
      adminToken
    );
    checks.push(['admin approve', approve.status]);

    const confirm = await request(
      'POST',
      `/api/sessions/${newSessionId}/confirm`,
      { response: 'CONFIRMED' },
      student2Token
    );
    checks.push(['student confirm', confirm.status]);

    const sessionDetail = await request('GET', `/api/sessions/${newSessionId}`, null, instructorToken);
    checks.push([
      'session detail',
      sessionDetail.status,
      sessionDetail.body?.approval?.decision ?? null,
      sessionDetail.body?.confirmations?.length ?? 0,
    ]);
  }

  const unread = await request('GET', '/api/notifications/unread/count', null, student2Token);
  checks.push(['notifications unread count', unread.status, unread.body?.unread ?? null]);

  console.log(JSON.stringify(checks, null, 2));
}

main();
