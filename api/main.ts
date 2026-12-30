import 'reflect-metadata';
import 'dotenv/config';
import { Body, Controller, Delete, Get, Headers, HttpException, Module, OnModuleInit, Param, Post, Put } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { Express, Request, Response, NextFunction } from 'express';
import express from 'express';
import mysql from 'mysql2/promise';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

type Contact = { whatsapp: string; email: string; telegram: string };
type StoredConfig = {
  contact?: Contact;
  hero?: Record<string, unknown>;
  about?: Record<string, unknown>;
  brands?: unknown[];
};
type MessageRecord = {
  id: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
};

const dataDir = join(process.cwd(), 'data');
const configPath = join(dataDir, 'config.json');
const messagesPath = join(dataDir, 'messages.json');
const sessions = new Set<string>();
const defaultContact: Contact = { whatsapp: '', email: '', telegram: '' };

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

function checkAuth(header?: string) {
  const token = header?.replace(/^Bearer /, '');
  if (!token || !sessions.has(token)) throw new HttpException('Unauthorized', 401);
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
    if (!pool) return;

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
      contact: saved.contact ?? defaultContact,
      hero: saved.hero ?? null,
      about: saved.about ?? null,
      brands: Array.isArray(saved.brands) ? saved.brands : null,
    };
  }

  @Post('messages')
  async message(@Body() body: Record<string, unknown>) {
    const { name, contact, message } = body;
    if (
      [name, contact, message].some(
        (v) => typeof v !== 'string' || !v.trim() || v.length > 2000,
      )
    ) {
      throw new HttpException('Invalid message', 400);
    }

    const record: MessageRecord = {
      id: randomUUID(),
      name: String(name).trim(),
      contact: String(contact).trim(),
      message: String(message).trim(),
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

  @Post('admin/login')
  login(@Body() body: { password?: string }) {
    const secret = process.env.IRPOINT_ADMIN_PASSWORD;
    if (!secret || body.password !== secret) throw new HttpException('Forbidden', 403);
    const token = randomUUID();
    sessions.add(token);
    return { token };
  }

  @Put('admin/config')
  async update(@Headers('authorization') auth: string | undefined, @Body() body: StoredConfig) {
    checkAuth(auth);
    const contact = body.contact;
    if (
      !contact ||
      (['whatsapp', 'email', 'telegram'] as const).some(
        (key) => typeof contact[key] !== 'string' || contact[key].length > 200,
      )
    ) {
      throw new HttpException('Invalid contact', 400);
    }

    const current = await this.config();
    const next: StoredConfig = {
      contact,
      hero: body.hero ?? current.hero ?? undefined,
      about: body.about ?? current.about ?? undefined,
      brands: Array.isArray(body.brands) ? body.brands : (current.brands ?? undefined),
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
    checkAuth(auth);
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
    checkAuth(auth);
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
  const app = await NestFactory.create(AppModule, { cors: true });
  const candidates = [
    join(import.meta.dirname, 'public'),
    join(process.cwd(), 'dist'),
    join(process.cwd(), 'public'),
  ];
  const distDir = candidates.find((dir) => existsSync(join(dir, 'index.html')));

  if (distDir) {
    const server = app.getHttpAdapter().getInstance() as Express;
    server.use(
      '/assets',
      express.static(join(distDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
      }),
    );
    server.use(express.static(distDir, { maxAge: '1h' }));
    server.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3001;
  const host = process.env.PORT ? '0.0.0.0' : '127.0.0.1';
  await app.listen(port, host);
  console.log(`IRPoint server: http://${host}:${port}`);
}
bootstrap();
