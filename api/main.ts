import 'reflect-metadata';
import 'dotenv/config';
import { Body, Controller, Delete, Get, Headers, HttpException, Module, Param, Post, Put } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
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
type MessageRecord = { id: string; name: string; contact: string; message: string; createdAt: string };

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

@Controller('api')
class ApiController {
  @Get('config')
  config() {
    const saved = readJson<StoredConfig>(configPath, { contact: defaultContact });
    return {
      contact: saved.contact ?? defaultContact,
      hero: saved.hero ?? null,
      about: saved.about ?? null,
      brands: Array.isArray(saved.brands) ? saved.brands : null,
    };
  }

  @Post('messages')
  message(@Body() body: Record<string, unknown>) {
    const { name, contact, message } = body;
    if (
      [name, contact, message].some(
        (v) => typeof v !== 'string' || !v.trim() || v.length > 2000,
      )
    ) {
      throw new HttpException('Invalid message', 400);
    }
    const messages = readJson<MessageRecord[]>(messagesPath, []);
    messages.unshift({
      id: randomUUID(),
      name: String(name).trim(),
      contact: String(contact).trim(),
      message: String(message).trim(),
      createdAt: new Date().toISOString(),
    });
    saveJson(messagesPath, messages);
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
  update(@Headers('authorization') auth: string | undefined, @Body() body: StoredConfig) {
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
    const current = readJson<StoredConfig>(configPath, {});
    const next: StoredConfig = {
      contact,
      hero: body.hero ?? current.hero,
      about: body.about ?? current.about,
      brands: Array.isArray(body.brands) ? body.brands : current.brands,
    };
    saveJson(configPath, next);
    return next;
  }

  @Get('admin/messages')
  messages(@Headers('authorization') auth: string | undefined) {
    checkAuth(auth);
    return readJson<MessageRecord[]>(messagesPath, []);
  }

  @Delete('admin/messages/:id')
  removeMessage(@Headers('authorization') auth: string | undefined, @Param('id') id: string) {
    checkAuth(auth);
    const messages = readJson<MessageRecord[]>(messagesPath, []);
    const filtered = messages.filter((m) => m.id !== id);
    saveJson(messagesPath, filtered);
    return { ok: true };
  }
}

@Module({ controllers: [ApiController] })
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  await app.listen(3001, '127.0.0.1');
  console.log('IRPoint API: http://127.0.0.1:3001');
}
bootstrap();
