import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { DatabaseModule } from './database/database.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OcrModule } from './ocr/ocr.module';
import { IsbnModule } from './isbn/isbn.module';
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
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        ssl: { rejectUnauthorized: false },
        autoLoadEntities: true,
        synchronize: true,
        logging: configService.get<string>('dev') ? true : false,
      }),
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
