import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { IProductSummary, SERVICES, TCP_PATTERNS } from '@app/common';

@Injectable()
export class ProductClient {
  constructor(@Inject(SERVICES.PRODUCT_SERVICE) private readonly client: ClientProxy) {}

  async findProduct(id: string): Promise<IProductSummary | null> {
    return firstValueFrom(
      this.client.send<IProductSummary | null>(TCP_PATTERNS.PRODUCT.FIND_ONE, id),
    );
  }
}
