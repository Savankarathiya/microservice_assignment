export const SERVICES = {
  PRODUCT_SERVICE: 'PRODUCT_SERVICE',
  ORDER_SERVICE: 'ORDER_SERVICE',
} as const;

export const TCP_PATTERNS = {
  PRODUCT: {
    FIND_ONE: 'product.findOne',
    FIND_ALL: 'product.findAll',
    CREATE: 'product.create',
    UPDATE: 'product.update',
    DELETE: 'product.delete',
  },
  ORDER: {
    FIND_ONE: 'order.findOne',
    FIND_ALL: 'order.findAll',
    CREATE: 'order.create',
    UPDATE: 'order.update',
    DELETE: 'order.delete',
  },
} as const;
