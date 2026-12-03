import { Module } from '@nestjs/common';
import { TRPCModule } from 'nestjs-trpc';
import { ProductsRouter } from './app.router';
import { LoggerMiddleware } from './ratelimitting.middleware';
import { AppContext } from './trpc.context';
import { TrpcPanelController } from './trpc-panel.controller';

@Module({
  imports: [TRPCModule.forRoot({ context: AppContext })],
  controllers: [TrpcPanelController],
  providers: [ProductsRouter, AppContext, LoggerMiddleware],
})
export class TrpcModule {}
