import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return '<h1>This is a post  heading</h1> Hello from nestjs front page!';
  }
}
