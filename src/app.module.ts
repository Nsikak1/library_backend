import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { DatabaseModule } from './database/database.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Book } from './database/entities/database.entity';
import { OcrModule } from './ocr/ocr.module';
import { IsbnModule } from './isbn/isbn.module';
import { AccessionNumber } from './database/entities/accession.entity';
import { ScannedPage } from './database/entities/scannedPage.entity';
import { RouterModule } from '@nestjs/core';
import { ImageAnalysisModule } from './image-analysis/image-analysis.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => [
        {
          // Fallback to 'public' if STATIC_PATH environment variable is missing
          rootPath: join(
            __dirname,
            '..',
            configService.get('STATIC_PATH') || 'uploads',
          ),
          serveRoot: '/',
          serveStaticOptions: {
            extensions: ['html', 'json', 'txt'],
          },
        },
      ],

      inject: [ConfigService],
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT!),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      autoLoadEntities: true,
      entities: [Book, AccessionNumber, ScannedPage],
      synchronize: true,
      logging: true,
    }),
    DatabaseModule,
    OcrModule,
    IsbnModule,
    RouterModule.register([
      {
        path: 'database',
        module: DatabaseModule,
      },
    ]),
    ImageAnalysisModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
