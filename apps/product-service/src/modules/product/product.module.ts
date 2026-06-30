import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductTcpController } from './product.tcp.controller';
import { ProductService } from './product.service';

@Module({
  controllers: [ProductController, ProductTcpController],
  providers: [ProductService],
})
export class ProductModule {}
