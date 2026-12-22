// TEST ONLY. A minimal stand-in for the Supabase Auth, Storage and Resend HTTP APIs so the
// app can be driven end to end offline. It proves app behaviour, NOT provider behaviour.
import { createServer } from 'node:http';
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import pg from 'pg';
import { newSecret, totp } from './totp.mjs';

export async function startFakeServices(databaseUrl, port = 54399) {
  const db = new pg.Pool({ connectionString: databaseUrl, max: 5 });
  db.on('error', (error) => console.error('fake service pool', error.message));
  const sessions = new Map(), refresh = new Map(), codes = new Map(), objects = new Map(), mail = [], sent = [];
  const factors = new Map();
  const factorsOf = (user) => [...factors.values()].filter((f) => f.user === user).map((f) => ({ id: f.id, factor_type: f.factor_type, friendly_name: f.friendly_name, status: f.status }));
  const hash = (password, salt = randomBytes(8).toString('hex')) => `${salt}:${scryptSync(password, salt, 32).toString('hex')}`;
  const matches = (password, stored) => Boolean(stored) && timingSafeEqual(Buffer.from(hash(password, stored.split(':')[0])), Buffer.from(stored));
  const one = async (sql, params) => (await db.query(sql, params)).rows[0];
  const userJson = (u) => ({ id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, email_confirmed_at: u.email_confirmed_at, user_metadata: u.raw_user_meta_data, app_metadata: {}, factors: factorsOf(u.id), created_at: u.created_at });
  const session = (u, aal = 'aal1') => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const access = `${part({ alg: 'HS256', typ: 'JWT' })}.${part({ sub: u.id, exp, aal, session_id: randomUUID() })}.${randomBytes(16).toString('base64url')}`;
    const renew = randomUUID();
    sessions.set(access, u.id); refresh.set(renew, u.id);
    return { access_token: access, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: renew, user: userJson(u) };
  };
  const link = (user, kind, redirectTo, challenge) => {
    const code = randomUUID();
    codes.set(code, { user: user.id, kind, challenge });
    const url = new URL(redirectTo); url.searchParams.set('code', code);
    mail.push({ to: user.email, kind, url: url.href });
  };

  const server = createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks);
    const url = new URL(req.url, 'http://fake');
    const path = url.pathname;
    const reply = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
    const fail = (status, code, message) => reply(status, { code: status, error_code: code, msg: message, message });
    try {
      const json = req.headers['content-type']?.includes('json') && raw.length ? JSON.parse(raw) : {};
      const bearer = req.headers.authorization?.replace(/^Bearer /, '');
      const current = async () => sessions.has(bearer) ? one('select * from auth.users where id = $1', [sessions.get(bearer)]) : null;
      const redirectTo = url.searchParams.get('redirect_to');

      if (path === '/test/mail') return reply(200, mail);
      if (path === '/test/sent') return reply(200, sent);
      if (path === '/emails') { sent.push(json); return reply(200, { id: randomUUID() }); }

      if (path === '/auth/v1/signup') {
        if (await one('select 1 from auth.users where email = $1', [json.email])) return fail(422, 'user_already_exists', 'User already registered');
        const u = await one('insert into auth.users(email, encrypted_password, raw_user_meta_data) values ($1,$2,$3) returning *', [json.email, hash(json.password), json.data ?? {}]);
        link(u, 'signup', redirectTo, json.code_challenge);
        return reply(200, userJson(u));
      }
      if (path === '/auth/v1/recover' || path === '/auth/v1/resend') {
        const u = await one('select * from auth.users where email = $1', [json.email]);
        if (u) link(u, path.endsWith('recover') ? 'recovery' : 'signup', redirectTo ?? mail.findLast((m) => m.to === u.email)?.url, json.code_challenge);
        return reply(200, {});
      }
      if (path === '/auth/v1/token') {
        const grant = url.searchParams.get('grant_type');
        if (grant === 'password') {
          const u = await one('select * from auth.users where email = $1', [json.email]);
          if (!u || !matches(json.password, u.encrypted_password)) return fail(400, 'invalid_credentials', 'Invalid login credentials');
          if (!u.email_confirmed_at) return fail(400, 'email_not_confirmed', 'Email not confirmed');
          return reply(200, session(u));
        }
        if (grant === 'pkce') {
          const entry = codes.get(json.auth_code);
          const challenge = createHash('sha256').update(json.code_verifier ?? '').digest('base64url');
          if (!entry || (entry.challenge && entry.challenge !== challenge)) return fail(400, 'bad_code_verifier', 'Invalid code');
          codes.delete(json.auth_code);
          return reply(200, session(await one('update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()) where id = $1 returning *', [entry.user])));
        }
        const id = refresh.get(json.refresh_token);
        if (!id) return fail(400, 'refresh_token_not_found', 'Invalid refresh token');
        refresh.delete(json.refresh_token);
        return reply(200, session(await one('select * from auth.users where id = $1', [id])));
      }
      if (path === '/auth/v1/user') {
        const u = await current();
        if (!u) return fail(401, 'bad_jwt', 'Invalid session');
        if (req.method === 'PUT' && json.email) link({ id: u.id, email: json.email }, 'email_change', redirectTo, json.code_challenge);
        if (req.method === 'PUT' && json.password) await db.query('update auth.users set encrypted_password = $2 where id = $1', [u.id, hash(json.password)]);
        return reply(200, userJson(u));
      }
      if (path.startsWith('/auth/v1/factors')) {
        const u = await current();
        if (!u) return fail(401, 'bad_jwt', 'Invalid session');
        const aal = JSON.parse(Buffer.from(bearer.split('.')[1], 'base64url')).aal;
        const [, , , , id, step] = path.split('/');
        const factor = factors.get(id);
        if (!id) {
          if (factorsOf(u.id).some((f) => f.status === 'verified') && aal !== 'aal2') return fail(403, 'insufficient_aal', 'AAL2 required');
          const secret = newSecret(), created = { id: randomUUID(), user: u.id, factor_type: 'totp', friendly_name: json.friendly_name, status: 'unverified', secret };
          factors.set(created.id, created);
          return reply(200, { id: created.id, type: 'totp', friendly_name: json.friendly_name, totp: { qr_code: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>', secret, uri: 'otpauth://totp/test' } });
        }
        if (factor?.user !== u.id) return fail(404, 'not_found', 'Factor not found');
        if (req.method === 'DELETE') { factors.delete(id); return reply(200, { id }); }
        if (step === 'challenge') return reply(200, { id: randomUUID(), type: 'totp', expires_at: Math.floor(Date.now() / 1000) + 300 });
        if (step === 'verify') {
          if (![-30000, 0, 30000].some((skew) => totp(factor.secret, Date.now() + skew) === json.code)) return fail(422, 'mfa_verification_failed', 'Invalid TOTP code entered');
          factor.status = 'verified';
          return reply(200, session(u, 'aal2'));
        }
      }
      if (path.startsWith('/auth/v1/admin/users/') && req.method === 'DELETE') {
        if (bearer !== 'test-service-key') return fail(403, 'denied', 'Admin only');
        const id = path.split('/').pop();
        await db.query("update auth.users set email = 'deleted-' || id || '@invalid', encrypted_password = null, raw_user_meta_data = '{}' where id = $1", [id]);
        for (const [token, owner] of sessions) if (owner === id) sessions.delete(token);
        return reply(200, {});
      }
      if (path === '/auth/v1/logout') {
        const id = sessions.get(bearer), scope = url.searchParams.get('scope');
        for (const [token, owner] of sessions) if (owner === id && (scope === 'others' ? token !== bearer : scope === 'local' ? token === bearer : true)) sessions.delete(token);
        res.writeHead(204); return res.end();
      }

      if (path.startsWith('/storage/v1/object')) {
        if (bearer !== 'test-service-key') return fail(403, 'denied', 'Private bucket');
        const key = decodeURIComponent(path.slice('/storage/v1/object/'.length));
        if (key.startsWith('list/')) return reply(200, []);
        if (req.method === 'POST') { objects.set(key, raw); return reply(200, { Key: key, Id: randomUUID() }); }
        if (req.method === 'DELETE') { for (const p of json.prefixes ?? []) objects.delete(`${key}/${p}`); return reply(200, []); }
        const data = objects.get(key);
        if (!data) return fail(404, 'not_found', 'Not found');
        res.writeHead(200, { 'Content-Type': 'image/webp' }); return res.end(data);
      }
      return fail(404, 'not_found', `Unhandled ${req.method} ${path}`);
    } catch (error) { console.error('fake service', error); return fail(500, 'fake_error', String(error)); }
  });
  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${port}`, objects, stop: async () => { server.closeAllConnections(); server.close(); await db.end(); } };
}
