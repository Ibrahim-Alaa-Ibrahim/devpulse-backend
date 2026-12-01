import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { MonitorsService } from './monitors.service';

@Controller('monitors')
export class MonitorsController {
  constructor(private readonly monitorsService: MonitorsService) {}

  @Post()
  create(
    @Body() body: { name: string; url: string; intervalSeconds?: number },
  ) {
    return this.monitorsService.create(
      body.name,
      body.url,
      body.intervalSeconds,
    );
  }

  @Get()
  findAll() {
    return this.monitorsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.monitorsService.findOne(id);
  }

  @Get(':id/checks')
  findChecks(@Param('id') id: string, @Query('limit') limit?: string) {
    const take = Math.min(Number(limit) || 50, 200);
    return this.monitorsService.findChecks(id, take);
  }
}
