import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { type Order } from '@order-prisma/client';
import { IProductSummary, OrderStatus } from '@app/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ProductClient } from '../../clients/product.client';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';

@Injectable()
export class OrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly productClient: ProductClient,
  ) {}

  async create(dto: CreateOrderDto): Promise<OrderResponseDto> {
    const product = await this.productClient.findProduct(dto.productId);
    if (!product) {
      throw new NotFoundException(`Product with ID '${dto.productId}' not found`);
    }

    const unitPrice = product.price;
    const totalPrice = Math.round(dto.quantity * unitPrice * 100) / 100;

    const order = await this.prisma.order.create({
      data: {
        orderNumber: this.generateOrderNumber(),
        productId: dto.productId,
        quantity: dto.quantity,
        unitPrice,
        totalPrice,
        status: OrderStatus.PENDING,
      },
    });

    return this.toResponseDto(order, product);
  }

  async findAll(): Promise<OrderResponseDto[]> {
    const orders = await this.prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
    });

    if (orders.length === 0) {
      return [];
    }

    const uniqueProductIds = [...new Set(orders.map((o) => o.productId))];
    const productResults = await Promise.all(
      uniqueProductIds.map((id) => this.productClient.findProduct(id)),
    );

    const productMap = new Map<string, IProductSummary | null>(
      uniqueProductIds.map((id, idx) => [id, productResults[idx]]),
    );

    return orders.map((order) =>
      this.toResponseDto(order, productMap.get(order.productId) ?? null),
    );
  }

  async findOne(id: string): Promise<OrderResponseDto> {
    const order = await this.findOrThrow(id);
    const product = await this.productClient.findProduct(order.productId);
    return this.toResponseDto(order, product);
  }

  async update(id: string, dto: UpdateOrderDto): Promise<OrderResponseDto> {
    await this.findOrThrow(id);

    const order = await this.prisma.order.update({
      where: { id },
      data: { status: dto.status },
    });

    const product = await this.productClient.findProduct(order.productId);
    return this.toResponseDto(order, product);
  }

  async remove(id: string): Promise<void> {
    await this.findOrThrow(id);
    await this.prisma.order.delete({ where: { id } });
  }

  private async findOrThrow(id: string): Promise<Order> {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order with ID '${id}' not found`);
    }
    return order;
  }

  private generateOrderNumber(): string {
    return `ORD-${randomUUID().replace(/-/g, '').substring(0, 12).toUpperCase()}`;
  }

  private toResponseDto(order: Order, product: IProductSummary | null): OrderResponseDto {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      productId: order.productId,
      quantity: order.quantity,
      unitPrice: order.unitPrice.toNumber(),
      totalPrice: order.totalPrice.toNumber(),
      status: order.status as OrderStatus,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      product,
    };
  }
}
