import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MonitorCheckerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MonitorCheckerService.name);
  private timer?: NodeJS.Timeout;
  private running = false;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.timer = setInterval(() => void this.tick(), 5000);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private async tick() {
    if (this.running) return;
    this.running = true;
    try {
      const monitors = await this.prisma.monitor.findMany({
        where: { isActive: true },
        include: { checks: { orderBy: { checkedAt: 'desc' }, take: 1 } },
      });

      const now = Date.now();
      const due = monitors.filter((m) => {
        const last = m.checks[0];
        return !last || now - last.checkedAt.getTime() >= m.intervalSeconds * 1000;
      });

      await Promise.all(due.map((m) => this.check(m)));
    } catch (err) {
      this.logger.error('Checker tick failed', err);
    } finally {
      this.running = false;
    }
  }

  private async check(monitor: { id: string; name: string; url: string }) {
    const start = Date.now();
    let isUp = false;
    let statusCode: number | null = null;
    let error: string | null = null;

    try {
      const res = await fetch(monitor.url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(10000),
      });
      statusCode = res.status;
      isUp = res.ok;
      if (!isUp) error = `HTTP ${res.status}`;
      await res.body?.cancel();
    } catch (e) {
      const cause = (e as { cause?: { message?: string; code?: string } }).cause;
      error = cause?.message || cause?.code || (e instanceof Error ? e.message : 'Request failed');
    }

    const responseMs = Date.now() - start;

    await this.prisma.monitorCheck.create({
      data: { monitorId: monitor.id, isUp, statusCode, responseMs, error },
    });

    this.logger.log(
      `${monitor.name}: ${isUp ? 'UP' : 'DOWN'} (${statusCode ?? 'no response'}, ${responseMs}ms)`,
    );
  }
}

