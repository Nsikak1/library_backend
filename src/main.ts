import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
// import fs from 'fs';

async function init() {
  // const httpsOptions = process.env.DEV
  //   ? {
  //       key: fs.readFileSync('./localhost+1-key.pem'),
  //       cert: fs.readFileSync('./localhost+1.pem'),
  //     }
  //   : undefined;
  const app = await NestFactory.create(AppModule /* { httpsOptions }*/);
  // const corsOrigin = process.env.DEV ? '*' : 'https://nsikak1.github.io';
  app.enableCors({
    origin: '*', // corsOrigin,
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');

  console.log(`Running on the server on ${await app.getUrl()}`);
}

void init();
