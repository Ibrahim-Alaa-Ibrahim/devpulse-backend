import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MonitorsService {
  constructor(private readonly prisma: PrismaService) {}

  create(name: string, url: string, intervalSeconds = 60) {
    if (!name?.trim()) throw new BadRequestException('Name is required');

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new BadRequestException('Invalid URL');
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new BadRequestException('URL must start with http:// or https://');
    }

    return this.prisma.monitor.create({
      data: {
        name: name.trim(),
        url: parsed.toString(),
        intervalSeconds: Math.max(Number(intervalSeconds) || 60, 10),
      },
    });
  }

  findAll() {
    return this.prisma.monitor.findMany({
      orderBy: { createdAt: 'desc' },
      include: { checks: { orderBy: { checkedAt: 'desc' }, take: 20 } },
    });
  }

  async findOne(id: string) {
    const monitor = await this.prisma.monitor.findUnique({ where: { id } });
    if (!monitor) throw new NotFoundException('Monitor not found');
    return monitor;
  }

  async findChecks(id: string, take = 50) {
    await this.findOne(id);
    return this.prisma.monitorCheck.findMany({
      where: { monitorId: id },
      orderBy: { checkedAt: 'desc' },
      take,
    });
  }
}

