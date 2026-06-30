import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { type Product, Prisma } from '@product-prisma/client';
import { ProductStatus, SortOrder, buildPaginationMeta, buildSkip } from '@app/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { ProductListResponseDto, ProductResponseDto } from './dto/product-response.dto';

const SORTABLE_FIELDS = new Set([
  'name',
  'sku',
  'price',
  'stock',
  'createdAt',
  'updatedAt',
] as const);

type SortableField = 'name' | 'sku' | 'price' | 'stock' | 'createdAt' | 'updatedAt';

@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProductDto): Promise<ProductResponseDto> {
    await this.assertSkuUnique(dto.sku);

    const product = await this.prisma.product.create({
      data: {
        name: dto.name,
        sku: dto.sku,
        description: dto.description ?? null,
        price: dto.price,
        currency: dto.currency ?? 'USD',
        stock: dto.stock ?? 0,
        status: dto.status ?? ProductStatus.ACTIVE,
      },
    });

    return this.toResponseDto(product);
  }

  async findAll(query: ProductQueryDto): Promise<ProductListResponseDto> {
    const { page = 1, limit = 10, search, status, sortBy, sortOrder = SortOrder.DESC } = query;

    const where: Prisma.ProductWhereInput = {
      ...(status !== undefined && { status }),
      ...(search !== undefined && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const orderByField: SortableField =
      sortBy !== undefined && SORTABLE_FIELDS.has(sortBy as SortableField)
        ? (sortBy as SortableField)
        : 'createdAt';

    const orderBy: Prisma.ProductOrderByWithRelationInput = {
      [orderByField]: sortOrder,
    };

    const [total, products] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        orderBy,
        skip: buildSkip(page, limit),
        take: limit,
      }),
    ]);

    return {
      data: products.map((p) => this.toResponseDto(p)),
      pagination: buildPaginationMeta(total, page, limit),
    };
  }

  async findOne(id: string): Promise<ProductResponseDto> {
    const product = await this.findOrThrow(id);
    return this.toResponseDto(product);
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductResponseDto> {
    await this.findOrThrow(id);

    if (dto.sku !== undefined) {
      await this.assertSkuUnique(dto.sku, id);
    }

    const product = await this.prisma.product.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.sku !== undefined && { sku: dto.sku }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.currency !== undefined && { currency: dto.currency }),
        ...(dto.stock !== undefined && { stock: dto.stock }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });

    return this.toResponseDto(product);
  }

  async remove(id: string): Promise<void> {
    await this.findOrThrow(id);
    await this.prisma.product.delete({ where: { id } });
  }

  private async findOrThrow(id: string): Promise<Product> {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with ID '${id}' not found`);
    }
    return product;
  }

  private async assertSkuUnique(sku: string, excludeId?: string): Promise<void> {
    const existing = await this.prisma.product.findFirst({
      where: {
        sku,
        ...(excludeId !== undefined && { id: { not: excludeId } }),
      },
    });
    if (existing) {
      throw new ConflictException(`Product with SKU '${sku}' already exists`);
    }
  }

  private toResponseDto(product: Product): ProductResponseDto {
    return {
      id: product.id,
      name: product.name,
      sku: product.sku,
      description: product.description,
      price: product.price.toNumber(),
      currency: product.currency,
      stock: product.stock,
      status: product.status as ProductStatus,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }
}
