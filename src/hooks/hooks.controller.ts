import { All, Controller, HttpCode, Param, Req } from '@nestjs/common';
import type { Request } from 'express';
import { HooksService } from './hooks.service';

@Controller('hooks')
export class HooksController {
  constructor(private readonly hooksService: HooksService) {}

  @All(':slug')
  @HttpCode(200)
  async receive(@Param('slug') slug: string, @Req() req: Request) {
    const log = await this.hooksService.ingest(slug, {
      method: req.method,
      headers: req.headers,
      body: req.body,
      query: req.query,
      ip: req.ip,
    });
    return { received: true, logId: log.id };
  }
}