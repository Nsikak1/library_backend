import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function init() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
  await app.listen(3000);
  console.log(`Running on the server on http://localhost:3000`);
}
init();
