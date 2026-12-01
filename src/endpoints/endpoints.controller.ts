import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { EndpointsService } from './endpoints.service';

@Controller('endpoints')
export class EndpointsController {
  constructor(private readonly endpointsService: EndpointsService) {}

  @Post()
  create(@Body('name') name: string) {
    return this.endpointsService.create(name);
  }

  @Get()
  findAll() {
    return this.endpointsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.endpointsService.findOne(id);
  }
  @Get(':id/logs')
  findLogs(@Param('id') id: string, @Query('limit') limit?: string) {
    const take = Math.min(Number(limit) || 50, 200);
    return this.endpointsService.findLogs(id, take);
  }
}