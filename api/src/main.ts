import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  // Load the .env file (secrets like JWT_SECRET) before anything starts.
  try {
    process.loadEnvFile();
  } catch {
    // No .env file (e.g. on a server) - real environment variables are used.
  }

  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
