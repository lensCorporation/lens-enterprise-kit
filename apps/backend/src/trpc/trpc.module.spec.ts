import { CacheModule } from '@nestjs/cache-manager';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import * as request from 'supertest';
import { TrpcModule } from './trpc.module';

describe('TrpcModule', () => {
  let app: INestApplication;
  const originalNodeEnv = process.env.NODE_ENV;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [
        CacheModule.register({ isGlobal: true }),
        ThrottlerModule.forRoot([{ ttl: 1000, limit: 10 }]),
        TrpcModule,
      ],
    }).compile();
    app = module.createNestApplication();
    await app.init();
  });

  afterEach(() => {
    if (originalNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalNodeEnv;
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  it('serves the existing product query through tRPC', async () => {
    const response = await request(app.getHttpServer())
      .get('/trpc/products.getProductById')
      .query({ input: JSON.stringify({ id: 'example' }) })
      .expect(200);

    expect(response.body.result.data).toEqual({ id: 'abc', name: 'John' });
  });

  it('renders a fresh panel in development', async () => {
    process.env.NODE_ENV = 'development';
    const response = await request(app.getHttpServer())
      .get('/panel')
      .expect('Content-Type', /html/)
      .expect('Cache-Control', 'no-store')
      .expect(200);

    expect(
      response.text.includes('"pathFromRootRouter":["products","getProductById"]'),
    ).toBe(true);
  });

  it('keeps the development panel unavailable in production', async () => {
    process.env.NODE_ENV = 'production';
    await request(app.getHttpServer()).get('/panel').expect(404);
  });
});
