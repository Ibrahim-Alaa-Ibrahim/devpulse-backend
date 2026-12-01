import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HooksService {
  constructor(private readonly prisma: PrismaService) {}

  async ingest(
    slug: string,
    data: {
      method: string;
      headers: unknown;
      body: unknown;
      query: unknown;
      ip?: string;
    },
  ) {
    const endpoint = await this.prisma.webhookEndpoint.findUnique({
      where: { slug },
    });
    if (!endpoint) throw new NotFoundException('Unknown webhook URL');

    return this.prisma.webhookLog.create({
      data: {
        endpointId: endpoint.id,
        method: data.method,
        headers: data.headers as Prisma.InputJsonValue,
        body: data.body as Prisma.InputJsonValue,
        query: data.query as Prisma.InputJsonValue,
        ip: data.ip,
      },
    });
  }
}