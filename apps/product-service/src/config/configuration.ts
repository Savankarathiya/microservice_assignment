export interface ProductServiceConfig {
  port: number;
  tcpPort: number;
  database: {
    url: string;
  };
  nodeEnv: string;
}

export default (): ProductServiceConfig => ({
  port: parseInt(process.env.PRODUCT_SERVICE_PORT ?? '3000', 10),
  tcpPort: parseInt(process.env.PRODUCT_TCP_PORT ?? '4000', 10),
  database: {
    url: process.env.DATABASE_URL ?? '',
  },
  nodeEnv: process.env.NODE_ENV ?? 'development',
});
