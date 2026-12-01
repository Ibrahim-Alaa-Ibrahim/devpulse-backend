import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { EndpointsModule } from './endpoints/endpoints.module';
import { HooksModule } from './hooks/hooks.module';
import { MonitorsModule } from './monitors/monitors.module';

@Module({
  imports: [PrismaModule, EndpointsModule, HooksModule, MonitorsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}