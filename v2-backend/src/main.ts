import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { PharmacieContextInterceptor } from './common/pharmacie-context.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix for all API routes
  app.setGlobalPrefix('api');

  // Enable CORS for the React frontend and mobile app
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Pharmacie-Id'],
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Global interceptor for pharmacy context
  app.useGlobalInterceptors(new PharmacieContextInterceptor());

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 PharmaCare API running on http://localhost:${port}/api`);
}
bootstrap();
