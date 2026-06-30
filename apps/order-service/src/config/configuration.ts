export interface OrderServiceConfig {
  port: number;
  tcpPort: number;
  productService: {
    host: string;
    port: number;
  };
  database: {
    url: string;
  };
  nodeEnv: string;
}

export default (): OrderServiceConfig => ({
  port: parseInt(process.env.ORDER_SERVICE_PORT ?? '3001', 10),
  tcpPort: parseInt(process.env.ORDER_TCP_PORT ?? '4001', 10),
  productService: {
    host: process.env.PRODUCT_SERVICE_HOST ?? 'localhost',
    port: parseInt(process.env.PRODUCT_TCP_PORT ?? '4000', 10),
  },
  database: {
    url: process.env.DATABASE_URL ?? '',
  },
  nodeEnv: process.env.NODE_ENV ?? 'development',
});
