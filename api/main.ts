import 'reflect-metadata';
import 'dotenv/config';
import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpException,
  Module,
  OnModuleInit,
  Param,
  Post,
  Put,
  Req,
  Res,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { Express, Request, Response, NextFunction } from 'express';
import express from 'express';
import mysql from 'mysql2/promise';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { join } from 'node:path';

type Contact = {
  whatsapp: string;
  email: string;
  telegram: string;
  instagram?: string;
  tiktok?: string;
  socialUrl?: string;
};
type BrandContacts = Record<string, Contact>;
type StoredConfig = {
  contactMode?: 'shared' | 'per-unit';
  contact?: Contact;
  brandContacts?: BrandContacts;
  hero?: Record<string, unknown>;
  about?: Record<string, unknown>;
  brands?: unknown[];
  faqs?: unknown[];
  media?: Record<string, unknown>;
};
type MessageRecord = {
  id: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
};
type UserRecord = {
  username: string;
  passwordHash: string;
  createdAt?: string;
};

const dataDir = join(process.cwd(), 'data');
const uploadsDir = join(dataDir, 'uploads');
const configPath = join(dataDir, 'config.json');
const messagesPath = join(dataDir, 'messages.json');
const usersPath = join(dataDir, 'users.json');
const sessions = new Map<string, { username: string; expiresAt: number }>();
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  const first = Array.isArray(fwd) ? fwd[0] : fwd?.split(',')[0];
  return (first || req.ip || 'unknown').trim();
}

function enforceRateLimit(key: string, maxRequests: number, windowMs: number) {
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  if (entry.count >= maxRequests) {
    throw new HttpException('Too Many Requests', 429);
  }
  entry.count += 1;
}

function sanitizeText(value: unknown, maxLen = 2000): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\0/g, '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeContactField(value: unknown, maxLen = 200): string {
  const cleaned = sanitizeText(value, maxLen);
  if (/^(javascript|data|vbscript):/i.test(cleaned)) return '';
  return cleaned;
}

function isValidImageBuffer(mimeType: string, buf: Buffer): boolean {
  if (mimeType === 'image/png') {
    return buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === 'image/jpeg') {
    return buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return (
      buf.length > 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimeType === 'image/svg+xml') {
    const text = buf.toString('utf8');
    return (
      text.includes('<svg') &&
      !/<script|javascript:|data:text\/html|on\w+\s*=/i.test(text)
    );
  }
  return false;
}
const defaultContact: Contact = {
  whatsapp: '',
  email: '',
  telegram: '',
  instagram: '',
  tiktok: '',
  socialUrl: '',
};

const ALLOWED_MIME = new Set(['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml']);

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hashHex] = stored.split(':');
  if (!salt || !hashHex) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(hashHex, 'hex');
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

function readJson<T>(path: string, fallback: T): T {
  try {
    return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(path: string, value: unknown) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(path, JSON.stringify(value, null, 2));
}

async function checkAuth(header?: string): Promise<string> {
  const token = header?.replace(/^Bearer /, '');
  if (!token) throw new HttpException('Unauthorized', 401);

  if (pool) {
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT username, expires_at AS expiresAt FROM admin_sessions WHERE token = ? LIMIT 1',
      [token],
    );
    const row = rows[0];
    if (!row || Date.now() > Number(row.expiresAt)) {
      await pool.query('DELETE FROM admin_sessions WHERE token = ?', [token]);
      throw new HttpException('Unauthorized', 401);
    }
    return String(row.username);
  }

  const session = sessions.get(token);
  if (!session || Date.now() > session.expiresAt) {
    sessions.delete(token);
    throw new HttpException('Unauthorized', 401);
  }
  return session.username;
}

let pool: mysql.Pool | null = null;

function createMysqlPool(): mysql.Pool | null {
  if (process.env.DATABASE_URL) {
    return mysql.createPool(process.env.DATABASE_URL);
  }
  if (process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME) {
    return mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 5,
    });
  }
  return null;
}

@Controller('api')
class ApiController implements OnModuleInit {
  async onModuleInit() {
    pool = createMysqlPool();
    if (pool) {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS site_config (
          id INT PRIMARY KEY,
          payload LONGTEXT NOT NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id VARCHAR(64) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          contact VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          created_at VARCHAR(64) NOT NULL
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(80) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS site_media (
          id VARCHAR(64) PRIMARY KEY,
          mime_type VARCHAR(64) NOT NULL,
          data LONGBLOB NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS admin_sessions (
          token VARCHAR(128) PRIMARY KEY,
          username VARCHAR(80) NOT NULL,
          expires_at BIGINT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      const [rows] = await pool.query<mysql.RowDataPacket[]>(
        'SELECT COUNT(*) AS total FROM admin_users',
      );
      if (Number(rows[0]?.total ?? 0) === 0) {
        await pool.query(
          'INSERT INTO admin_users (username, password_hash) VALUES (?, ?)',
          ['admin', hashPassword('admin123')],
        );
      }
    } else {
      const users = readJson<UserRecord[]>(usersPath, []);
      if (users.length === 0) {
        saveJson(usersPath, [
          {
            username: 'admin',
            passwordHash: hashPassword('admin123'),
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    }
  }

  @Get('health')
  health() {
    return { ok: true, storage: pool ? 'mysql' : 'local' };
  }

  @Get('config')
  async config() {
    let saved: StoredConfig = { contact: defaultContact };
    if (pool) {
      const [rows] = await pool.query<mysql.RowDataPacket[]>(
        'SELECT payload FROM site_config WHERE id = 1 LIMIT 1',
      );
      if (rows[0]?.payload) {
        saved = JSON.parse(String(rows[0].payload)) as StoredConfig;
      }
    } else {
      saved = readJson<StoredConfig>(configPath, { contact: defaultContact });
    }

    return {
      contactMode: saved.contactMode ?? 'per-unit',
      contact: { ...defaultContact, ...(saved.contact ?? {}) },
      brandContacts: saved.brandContacts ?? null,
      hero: saved.hero ?? null,
      about: saved.about ?? null,
      brands: Array.isArray(saved.brands) ? saved.brands : null,
      faqs: Array.isArray(saved.faqs) ? saved.faqs : null,
      media: saved.media ?? null,
    };
  }

  @Post('messages')
  async message(@Req() req: Request, @Body() body: Record<string, unknown>) {
    enforceRateLimit(`msg:${getClientIp(req)}`, 10, 10 * 60 * 1000);
    const name = sanitizeText(body.name, 120);
    const contact = sanitizeText(body.contact, 160);
    const message = sanitizeText(body.message, 2000);
    if (!name || !contact || !message) {
      throw new HttpException('Invalid message', 400);
    }

    const record: MessageRecord = {
      id: randomUUID(),
      name,
      contact,
      message,
      createdAt: new Date().toISOString(),
    };

    if (pool) {
      await pool.query(
        'INSERT INTO contact_messages (id, name, contact, message, created_at) VALUES (?, ?, ?, ?, ?)',
        [record.id, record.name, record.contact, record.message, record.createdAt],
      );
    } else {
      const messages = readJson<MessageRecord[]>(messagesPath, []);
      messages.unshift(record);
      saveJson(messagesPath, messages);
    }

    return { ok: true };
  }

  @Get('media/:id')
  async getMedia(@Param('id') id: string, @Res() res: Response) {
    if (!/^[a-zA-Z0-9-]+$/.test(id)) {
      throw new HttpException('Invalid media id', 400);
    }

    if (pool) {
      const [rows] = await pool.query<mysql.RowDataPacket[]>(
        'SELECT mime_type, data FROM site_media WHERE id = ? LIMIT 1',
        [id],
      );
      if (!rows[0]) throw new HttpException('Not found', 404);
      res.setHeader('Content-Type', String(rows[0].mime_type));
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.send(rows[0].data);
    }

    const meta = readJson<Record<string, string>>(join(uploadsDir, `${id}.json`), {});
    const filePath = join(uploadsDir, `${id}.bin`);
    if (!meta.mimeType || !existsSync(filePath)) throw new HttpException('Not found', 404);
    res.setHeader('Content-Type', meta.mimeType);
    return res.send(readFileSync(filePath));
  }

  @Get('admin/media')
  async listMedia(@Headers('authorization') auth: string | undefined) {
    await checkAuth(auth);
    if (pool) {
      const [rows] = await pool.query<mysql.RowDataPacket[]>(
        'SELECT id, mime_type AS mimeType, OCTET_LENGTH(data) AS bytes, created_at AS createdAt FROM site_media ORDER BY created_at DESC',
      );
      return rows.map((r) => ({ ...r, url: `/api/media/${String(r.id)}` }));
    }
    if (!existsSync(uploadsDir)) return [];
    return readdirSync(uploadsDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => {
        const id = f.replace(/\.json$/, '');
        const meta = readJson<Record<string, string>>(join(uploadsDir, f), {});
        const binPath = join(uploadsDir, `${id}.bin`);
        const bytes = existsSync(binPath) ? statSync(binPath).size : 0;
        return { id, mimeType: meta.mimeType ?? 'application/octet-stream', bytes, url: `/api/media/${id}` };
      });
  }

  @Post('admin/media')
  async uploadMedia(
    @Headers('authorization') auth: string | undefined,
    @Body() body: { mimeType?: string; base64?: string },
  ) {
    await checkAuth(auth);
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType : '';
    const base64 = typeof body.base64 === 'string' ? body.base64 : '';
    if (!ALLOWED_MIME.has(mimeType) || !base64) {
      throw new HttpException('Format gambar harus WebP, PNG, JPG, atau SVG', 400);
    }

    const rawBase64 = base64.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(rawBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      throw new HttpException('Ukuran gambar maksimal 2 MB', 400);
    }
    if (!isValidImageBuffer(mimeType, buffer)) {
      throw new HttpException('Isi file gambar tidak valid atau berbahaya', 400);
    }

    const id = randomUUID();
    if (pool) {
      await pool.query('INSERT INTO site_media (id, mime_type, data) VALUES (?, ?, ?)', [
        id,
        mimeType,
        buffer,
      ]);
    } else {
      mkdirSync(uploadsDir, { recursive: true });
      writeFileSync(join(uploadsDir, `${id}.bin`), buffer);
      writeFileSync(join(uploadsDir, `${id}.json`), JSON.stringify({ mimeType }));
    }

    return { id, url: `/api/media/${id}` };
  }

  @Delete('admin/media/:id')
  async removeMedia(@Headers('authorization') auth: string | undefined, @Param('id') id: string) {
    await checkAuth(auth);
    if (!/^[a-zA-Z0-9-]+$/.test(id)) {
      throw new HttpException('Invalid media id', 400);
    }
    if (pool) {
      await pool.query('DELETE FROM site_media WHERE id = ?', [id]);
    } else {
      const binPath = join(uploadsDir, `${id}.bin`);
      const jsonPath = join(uploadsDir, `${id}.json`);
      if (existsSync(binPath)) unlinkSync(binPath);
      if (existsSync(jsonPath)) unlinkSync(jsonPath);
    }
    return { ok: true };
  }

  @Post('admin/login')
  async login(@Req() req: Request, @Body() body: { username?: string; password?: string }) {
    enforceRateLimit(`login:${getClientIp(req)}`, 8, 15 * 60 * 1000);
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username) || !password || password.length > 128) {
      throw new HttpException('Forbidden', 403);
    }

    let storedHash: string | null = null;
    if (pool) {
      const [rows] = await pool.query<mysql.RowDataPacket[]>(
        'SELECT password_hash FROM admin_users WHERE username = ? LIMIT 1',
        [username],
      );
      if (rows[0]?.password_hash) {
        storedHash = String(rows[0].password_hash);
      }
    } else {
      const users = readJson<UserRecord[]>(usersPath, []);
      const found = users.find((u) => u.username === username);
      storedHash = found?.passwordHash ?? null;
    }

    if (!storedHash || !verifyPassword(password, storedHash)) {
      throw new HttpException('Forbidden', 403);
    }

    const token = randomUUID();
    const expiresAt = Date.now() + SESSION_TTL_MS;
    if (pool) {
      await pool.query('DELETE FROM admin_sessions WHERE expires_at < ?', [Date.now()]);
      await pool.query(
        'INSERT INTO admin_sessions (token, username, expires_at) VALUES (?, ?, ?)',
        [token, username, expiresAt],
      );
    } else {
      sessions.set(token, { username, expiresAt });
    }
    return { token, username };
  }

  @Post('admin/logout')
  async logout(@Headers('authorization') auth: string | undefined) {
    const token = auth?.replace(/^Bearer /, '');
    if (token) {
      if (pool) {
        await pool.query('DELETE FROM admin_sessions WHERE token = ?', [token]);
      } else {
        sessions.delete(token);
      }
    }
    return { ok: true };
  }

  @Get('admin/users')
  async listUsers(@Headers('authorization') auth: string | undefined) {
    await checkAuth(auth);
    if (pool) {
      const [rows] = await pool.query<mysql.RowDataPacket[]>(
        'SELECT username, created_at AS createdAt FROM admin_users ORDER BY id ASC',
      );
      return rows;
    }
    return readJson<UserRecord[]>(usersPath, []).map((u) => ({
      username: u.username,
      createdAt: u.createdAt ?? '',
    }));
  }

  @Post('admin/users')
  async createUser(
    @Headers('authorization') auth: string | undefined,
    @Body() body: { username?: string; password?: string },
  ) {
    await checkAuth(auth);
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!/^[a-z0-9_.-]{3,40}$/.test(username) || password.length < 6 || password.length > 100) {
      throw new HttpException('Username (3-40 huruf/angka) & password minimal 6 karakter', 400);
    }

    const hash = hashPassword(password);
    if (pool) {
      try {
        await pool.query('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)', [
          username,
          hash,
        ]);
      } catch {
        throw new HttpException('Username sudah digunakan', 409);
      }
    } else {
      const users = readJson<UserRecord[]>(usersPath, []);
      if (users.some((u) => u.username === username)) {
        throw new HttpException('Username sudah digunakan', 409);
      }
      users.push({ username, passwordHash: hash, createdAt: new Date().toISOString() });
      saveJson(usersPath, users);
    }

    return { ok: true, username };
  }

  @Delete('admin/users/:username')
  async deleteUser(
    @Headers('authorization') auth: string | undefined,
    @Param('username') target: string,
  ) {
    const active = await checkAuth(auth);
    if (active === target) {
      throw new HttpException('Tidak dapat menghapus akun yang sedang login', 400);
    }
    if (pool) {
      const [rows] = await pool.query<mysql.RowDataPacket[]>(
        'SELECT COUNT(*) AS total FROM admin_users',
      );
      if (Number(rows[0]?.total ?? 0) <= 1) {
        throw new HttpException('Minimal harus ada 1 akun admin', 400);
      }
      await pool.query('DELETE FROM admin_users WHERE username = ?', [target]);
    } else {
      const users = readJson<UserRecord[]>(usersPath, []);
      if (users.length <= 1) throw new HttpException('Minimal harus ada 1 akun admin', 400);
      saveJson(
        usersPath,
        users.filter((u) => u.username !== target),
      );
    }
    return { ok: true };
  }

  @Put('admin/password')
  async updatePassword(
    @Headers('authorization') auth: string | undefined,
    @Body() body: { newPassword?: string },
  ) {
    const username = await checkAuth(auth);
    const nextPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (nextPassword.length < 6 || nextPassword.length > 100) {
      throw new HttpException('Password minimal 6 karakter', 400);
    }
    const nextHash = hashPassword(nextPassword);

    if (pool) {
      await pool.query('UPDATE admin_users SET password_hash = ? WHERE username = ?', [
        nextHash,
        username,
      ]);
    } else {
      const users = readJson<UserRecord[]>(usersPath, []);
      const updated = users.map((u) =>
        u.username === username ? { ...u, passwordHash: nextHash } : u,
      );
      saveJson(usersPath, updated);
    }

    return { ok: true };
  }

  @Put('admin/config')
  async update(@Headers('authorization') auth: string | undefined, @Body() body: StoredConfig) {
    await checkAuth(auth);
    const contact = body.contact;
    if (
      !contact ||
      (['whatsapp', 'email', 'telegram'] as const).some(
        (key) => typeof contact[key] !== 'string' || contact[key].length > 200,
      )
    ) {
      throw new HttpException('Invalid contact', 400);
    }

    const safeContact: Contact = {
      whatsapp: sanitizeContactField(contact.whatsapp),
      email: sanitizeContactField(contact.email),
      telegram: sanitizeContactField(contact.telegram),
      instagram: sanitizeContactField(contact.instagram),
      tiktok: sanitizeContactField(contact.tiktok),
      socialUrl: sanitizeContactField(contact.socialUrl),
    };

    const current = await this.config();
    const next: StoredConfig = {
      contactMode: body.contactMode === 'shared' ? 'shared' : 'per-unit',
      contact: safeContact,
      brandContacts: body.brandContacts ?? current.brandContacts ?? undefined,
      hero: body.hero ?? current.hero ?? undefined,
      about: body.about ?? current.about ?? undefined,
      brands: Array.isArray(body.brands) ? body.brands : (current.brands ?? undefined),
      faqs: Array.isArray(body.faqs) ? body.faqs : (current.faqs ?? undefined),
      media: body.media ?? current.media ?? undefined,
    };

    if (pool) {
      await pool.query(
        `INSERT INTO site_config (id, payload) VALUES (1, ?)
         ON DUPLICATE KEY UPDATE payload = VALUES(payload)`,
        [JSON.stringify(next)],
      );
    } else {
      saveJson(configPath, next);
    }

    return next;
  }

  @Get('admin/messages')
  async messages(@Headers('authorization') auth: string | undefined) {
    await checkAuth(auth);
    if (pool) {
      const [rows] = await pool.query<mysql.RowDataPacket[]>(
        'SELECT id, name, contact, message, created_at AS createdAt FROM contact_messages ORDER BY created_at DESC',
      );
      return rows;
    }
    return readJson<MessageRecord[]>(messagesPath, []);
  }

  @Delete('admin/messages/:id')
  async removeMessage(@Headers('authorization') auth: string | undefined, @Param('id') id: string) {
    await checkAuth(auth);
    if (pool) {
      await pool.query('DELETE FROM contact_messages WHERE id = ?', [id]);
    } else {
      const messages = readJson<MessageRecord[]>(messagesPath, []);
      saveJson(
        messagesPath,
        messages.filter((m) => m.id !== id),
      );
    }
    return { ok: true };
  }
}

@Module({ controllers: [ApiController] })
class AppModule {}

async function bootstrap() {
  const allowedOrigins = new Set([
    'https://irpointstore.com',
    'https://www.irpointstore.com',
    ...(process.env.NODE_ENV === 'production'
      ? []
      : [
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          'http://localhost:3001',
          'http://127.0.0.1:3001',
        ]),
  ]);
  const app = await NestFactory.create(AppModule, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    },
  });
  const server = app.getHttpAdapter().getInstance() as Express;
  server.disable('x-powered-by');
  server.set('trust proxy', 1);
  server.use(express.json({ limit: '4mb' }));
  server.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
  });

  const candidates = [
    join(import.meta.dirname, 'public'),
    join(process.cwd(), 'dist'),
    join(process.cwd(), 'public'),
  ];
  const distDir = candidates.find((dir) => existsSync(join(dir, 'index.html')));

  if (distDir) {
    const ardPath = join(distDir, '.well-known', 'ard.json');
    if (existsSync(ardPath)) {
      server.get('/.well-known/ard.json', (_req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.sendFile(ardPath);
      });
    }
    server.use(
      '/assets',
      express.static(join(distDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
        setHeaders: (res) => {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        },
      }),
    );
    server.use(
      express.static(distDir, {
        maxAge: '1h',
        dotfiles: 'deny',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      }),
    );
    server.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        return next();
      }
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      return res.sendFile(join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3001;
  const host = process.env.PORT ? '0.0.0.0' : '127.0.0.1';
  await app.listen(port, host);
  console.log(`IRPoint server: http://${host}:${port}`);
}
bootstrap();
