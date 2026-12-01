import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // أضف السطر ده هنا للسماح بالاتصال من أي فرونت إند
  app.enableCors();

  await app.listen(4000);
}
bootstrap();
