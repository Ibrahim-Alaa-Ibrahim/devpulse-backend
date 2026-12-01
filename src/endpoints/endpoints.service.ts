import { Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EndpointsService {
  constructor(private readonly prisma: PrismaService) {}

  create(name: string) {
    const slug = randomBytes(6).toString('hex');
    return this.prisma.webhookEndpoint.create({
      data: { name, slug },
    });
  }

  findAll() {
    return this.prisma.webhookEndpoint.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const endpoint = await this.prisma.webhookEndpoint.findUnique({
      where: { id },
    });
    if (!endpoint) throw new NotFoundException('Endpoint not found');
    return endpoint;
  }
    async findLogs(id: string, take = 50) {
    await this.findOne(id);
    return this.prisma.webhookLog.findMany({
      where: { endpointId: id },
      orderBy: { receivedAt: 'desc' },
      take,
    });
  }
}