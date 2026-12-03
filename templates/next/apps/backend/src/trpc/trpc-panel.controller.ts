import { Controller, Get, Header, NotFoundException } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { AppRouterHost } from 'nestjs-trpc';

@ApiExcludeController()
@Controller()
export class TrpcPanelController {
  constructor(private readonly appRouterHost: AppRouterHost) {}

  @Get('/panel')
  @Header('Cache-Control', 'no-store')
  async panel(): Promise<string> {
    if (process.env.NODE_ENV !== 'development') {
      throw new NotFoundException();
    }

    const { renderTrpcPanel } = await import('axpanel-trpc');
    return renderTrpcPanel(this.appRouterHost.appRouter, { url: '/trpc' });
  }
}
