import { Controller, NotFoundException } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { IProductSummary, TCP_PATTERNS } from '@app/common';
import { ProductService } from './product.service';

@Controller()
export class ProductTcpController {
  constructor(private readonly productService: ProductService) {}

  @MessagePattern(TCP_PATTERNS.PRODUCT.FIND_ONE)
  async findOne(@Payload() id: string): Promise<IProductSummary | null> {
    try {
      const product = await this.productService.findOne(id);
      return { id: product.id, name: product.name, sku: product.sku, price: product.price };
    } catch (err) {
      if (err instanceof NotFoundException) {
        return null;
      }
      throw err;
    }
  }
}
