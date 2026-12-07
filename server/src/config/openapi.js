const idParameter = (name, description) => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'string', format: 'uuid' },
});

const jsonBody = (schema, required = true) => ({
  required,
  content: { 'application/json': { schema } },
});

const response = (description) => ({ description });

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'Vijaya Furnishers API',
    version: '1.0.0',
    description: 'Interactive API documentation. Sign in with /auth/login to authorize protected calls using the HttpOnly cookie.',
  },
  servers: [{ url: 'http://localhost:5000/api/v1', description: 'Local development API' }],
  tags: [
    { name: 'Health' }, { name: 'Authentication' }, { name: 'Products' },
    { name: 'Cart' }, { name: 'Wishlist' }, { name: 'Orders' },
    { name: 'Addresses' }, { name: 'Reviews' }, { name: 'Promotions' },
    { name: 'Contact' }, { name: 'Newsletter' }, { name: 'Admin' },
  ],
  components: {
    securitySchemes: {
      accessCookie: { type: 'apiKey', in: 'cookie', name: 'accessToken' },
    },
    schemas: {
      ProductInput: {
        type: 'object',
        required: ['name', 'category', 'description', 'price'],
        properties: {
          name: { type: 'string', minLength: 3 },
          category: { type: 'string', enum: ['Sofas', 'Beds', 'Dining', 'Chairs', 'Storage', 'Decor'] },
          description: { type: 'string', minLength: 50 },
          price: { type: 'number', minimum: 0, description: 'Price in NPR' },
          oldPrice: { type: 'number', minimum: 0 },
          stock: { type: 'integer', minimum: 0 },
          material: { type: 'string' },
          images: { type: 'array', items: { type: 'string', format: 'uri' }, description: 'Cloudinary image URLs; use multipart upload to upload files.' },
        },
      },
      Address: {
        type: 'object',
        required: ['label', 'line1', 'city', 'state', 'zip', 'country'],
        properties: {
          label: { type: 'string' }, line1: { type: 'string' }, line2: { type: 'string' },
          city: { type: 'string' }, state: { type: 'string' }, zip: { type: 'string' },
          country: { type: 'string', default: 'Nepal' },
        },
      },
      Error: {
        type: 'object',
        properties: { success: { type: 'boolean', example: false }, message: { type: 'string' } },
      },
    },
  },
  paths: {
    '/health': {
      get: { tags: ['Health'], summary: 'Check API and PostgreSQL connection', responses: { 200: response('Database connected'), 503: response('Database unavailable') } },
    },
    '/auth/register': {
      post: {
        tags: ['Authentication'], summary: 'Create an account',
        requestBody: jsonBody({ type: 'object', required: ['name', 'email', 'password'], properties: { name: { type: 'string' }, email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 8 } } }),
        responses: { 201: response('Account created and login cookies set'), 400: response('Validation error') },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'], summary: 'Log in',
        requestBody: jsonBody({ type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', format: 'email' }, password: { type: 'string' }, rememberMe: { type: 'boolean' } } }),
        responses: { 200: response('Login cookies set'), 401: response('Invalid credentials') },
      },
    },
    '/auth/me': {
      get: { tags: ['Authentication'], summary: 'Get current user', security: [{ accessCookie: [] }], responses: { 200: response('User details'), 401: response('Login required') } },
    },
    '/auth/logout': {
      post: { tags: ['Authentication'], summary: 'Log out', responses: { 200: response('Cookies cleared') } },
    },
    '/auth/refresh': {
      post: { tags: ['Authentication'], summary: 'Refresh login tokens', responses: { 200: response('Refreshed tokens'), 401: response('Refresh token invalid or expired') } },
    },
    '/auth/profile': {
      put: {
        tags: ['Authentication'], summary: 'Update current profile', security: [{ accessCookie: [] }],
        requestBody: jsonBody({ type: 'object', properties: { name: { type: 'string' }, email: { type: 'string', format: 'email' }, phone: { type: 'string' }, avatar: { type: 'string' } } }),
        responses: { 200: response('Profile updated') },
      },
    },
    '/auth/change-password': {
      put: {
        tags: ['Authentication'], summary: 'Change password', security: [{ accessCookie: [] }],
        requestBody: jsonBody({ type: 'object', required: ['currentPassword', 'newPassword'], properties: { currentPassword: { type: 'string' }, newPassword: { type: 'string', minLength: 8 } } }),
        responses: { 200: response('Password changed') },
      },
    },
    '/auth/forgot-password': {
      post: {
        tags: ['Authentication'], summary: 'Request password reset',
        requestBody: jsonBody({ type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } }),
        responses: { 200: response('Reset instructions sent when account exists') },
      },
    },
    '/auth/reset-password/{token}': {
      post: {
        tags: ['Authentication'], summary: 'Reset password using email token',
        parameters: [{ name: 'token', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: jsonBody({ type: 'object', required: ['password'], properties: { password: { type: 'string', minLength: 8 } } }),
        responses: { 200: response('Password reset') },
      },
    },
    '/products': {
      get: {
        tags: ['Products'], summary: 'List and filter active products',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['price_asc', 'price_desc', 'rating', 'newest', 'popular', 'name_asc'] } },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
        ],
        responses: { 200: response('Product page, categories, and pagination') },
      },
      post: {
        tags: ['Products'], summary: 'Create a product (admin)',
        security: [{ accessCookie: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ProductInput' } },
            'multipart/form-data': {
              schema: {
                allOf: [
                  { $ref: '#/components/schemas/ProductInput' },
                  { type: 'object', properties: { images: { type: 'array', maxItems: 10, items: { type: 'string', format: 'binary' } } } },
                ],
              },
            },
          },
        },
        responses: { 201: response('Product stored in PostgreSQL with Cloudinary image URLs'), 401: response('Login required'), 403: response('Admin role required') },
      },
    },
    '/products/featured': {
      get: { tags: ['Products'], summary: 'Get featured products', responses: { 200: response('Featured products') } },
    },
    '/products/categories': {
      get: { tags: ['Products'], summary: 'List categories', responses: { 200: response('Categories') } },
    },
    '/products/{idOrSlug}': {
      get: { tags: ['Products'], summary: 'Get a product by UUID or slug', parameters: [idParameter('idOrSlug', 'Product UUID or slug')], responses: { 200: response('Product details'), 404: response('Product not found') } },
      put: {
        tags: ['Products'], summary: 'Update a product (admin)', security: [{ accessCookie: [] }],
        parameters: [idParameter('idOrSlug', 'Product UUID')],
        requestBody: jsonBody({ $ref: '#/components/schemas/ProductInput' }, false),
        responses: { 200: response('Product updated') },
      },
      delete: {
        tags: ['Products'], summary: 'Deactivate a product (admin)', security: [{ accessCookie: [] }],
        parameters: [idParameter('idOrSlug', 'Product UUID')],
        responses: { 200: response('Product deactivated') },
      },
    },
    '/products/{id}/related': {
      get: { tags: ['Products'], summary: 'Get related products', parameters: [idParameter('id', 'Product UUID')], responses: { 200: response('Related products') } },
    },
    '/products/upload': {
      post: {
        tags: ['Products'], summary: 'Upload product photos to Cloudinary (admin)', security: [{ accessCookie: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['images'],
                properties: {
                  images: {
                    type: 'array',
                    maxItems: 10,
                    items: { type: 'string', format: 'binary' },
                  },
                },
              },
            },
          },
        },
        responses: { 201: response('Uploaded image URLs') },
      },
    },
    '/cart': {
      get: { tags: ['Cart'], summary: 'Get current user cart', security: [{ accessCookie: [] }], responses: { 200: response('Cart and subtotal') } },
      post: {
        tags: ['Cart'], summary: 'Add product to cart', security: [{ accessCookie: [] }],
        requestBody: jsonBody({ type: 'object', required: ['productId', 'quantity'], properties: { productId: { type: 'string', format: 'uuid' }, quantity: { type: 'integer', minimum: 1 }, color: { type: 'string' } } }),
        responses: { 201: response('Updated cart') },
      },
      delete: { tags: ['Cart'], summary: 'Clear cart', security: [{ accessCookie: [] }], responses: { 200: response('Cart cleared') } },
    },
    '/cart/merge': {
      post: {
        tags: ['Cart'], summary: 'Merge local cart into account cart', security: [{ accessCookie: [] }],
        requestBody: jsonBody({ type: 'object', required: ['items'], properties: { items: { type: 'array', items: { type: 'object', required: ['productId', 'quantity'], properties: { productId: { type: 'string', format: 'uuid' }, quantity: { type: 'integer', minimum: 1 }, color: { type: 'string' } } } } } }),
        responses: { 200: response('Merged cart') },
      },
    },
    '/cart/{itemId}': {
      put: {
        tags: ['Cart'], summary: 'Update cart item quantity', security: [{ accessCookie: [] }],
        parameters: [idParameter('itemId', 'Cart item UUID')],
        requestBody: jsonBody({ type: 'object', required: ['quantity'], properties: { quantity: { type: 'integer', minimum: 1 } } }),
        responses: { 200: response('Updated cart'), 404: response('Cart item not found') },
      },
      delete: {
        tags: ['Cart'], summary: 'Remove cart item', security: [{ accessCookie: [] }],
        parameters: [idParameter('itemId', 'Cart item UUID')],
        responses: { 200: response('Updated cart'), 404: response('Cart item not found') },
      },
    },
    '/wishlist': {
      get: { tags: ['Wishlist'], summary: 'Get wishlist', security: [{ accessCookie: [] }], responses: { 200: response('Wishlist products') } },
      delete: { tags: ['Wishlist'], summary: 'Clear wishlist', security: [{ accessCookie: [] }], responses: { 200: response('Wishlist cleared') } },
    },
    '/wishlist/{productId}': {
      post: { tags: ['Wishlist'], summary: 'Add a product to wishlist', security: [{ accessCookie: [] }], parameters: [idParameter('productId', 'Product UUID')], responses: { 201: response('Product added') } },
      delete: { tags: ['Wishlist'], summary: 'Remove product from wishlist', security: [{ accessCookie: [] }], parameters: [idParameter('productId', 'Product UUID')], responses: { 200: response('Product removed') } },
    },
    '/wishlist/{productId}/check': {
      get: { tags: ['Wishlist'], summary: 'Check wishlist membership', security: [{ accessCookie: [] }], parameters: [idParameter('productId', 'Product UUID')], responses: { 200: response('Wishlist membership') } },
    },
    '/wishlist/merge': {
      post: {
        tags: ['Wishlist'], summary: 'Merge local wishlist into account wishlist', security: [{ accessCookie: [] }],
        requestBody: jsonBody({ type: 'object', required: ['products'], properties: { products: { type: 'array', items: { type: 'string', format: 'uuid' } } } }),
        responses: { 200: response('Merged wishlist') },
      },
    },
    '/orders': {
      get: { tags: ['Orders'], summary: 'Get current user orders', security: [{ accessCookie: [] }], responses: { 200: response('Order history') } },
      post: {
        tags: ['Orders'], summary: 'Place a cash-on-delivery order', security: [{ accessCookie: [] }],
        requestBody: jsonBody({ type: 'object', required: ['shippingAddress', 'paymentMethod'], properties: { shippingAddress: { $ref: '#/components/schemas/Address' }, paymentMethod: { type: 'string', enum: ['cod'] }, promoCode: { type: 'string' } } }),
        responses: { 201: response('Order placed; stock, promo usage, and cart updated transactionally') },
      },
    },
    '/orders/{id}': {
      get: { tags: ['Orders'], summary: 'Get an order', security: [{ accessCookie: [] }], parameters: [idParameter('id', 'Order UUID')], responses: { 200: response('Order details') } },
    },
    '/orders/{id}/cancel': {
      put: { tags: ['Orders'], summary: 'Cancel eligible order', security: [{ accessCookie: [] }], parameters: [idParameter('id', 'Order UUID')], responses: { 200: response('Order cancelled and stock restored') } },
    },
    '/users/addresses': {
      get: { tags: ['Addresses'], summary: 'List saved addresses', security: [{ accessCookie: [] }], responses: { 200: response('Saved addresses') } },
      post: { tags: ['Addresses'], summary: 'Save an address', security: [{ accessCookie: [] }], requestBody: jsonBody({ $ref: '#/components/schemas/Address' }), responses: { 201: response('Address saved') } },
    },
    '/users/addresses/{id}': {
      put: {
        tags: ['Addresses'], summary: 'Update a saved address', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'Address UUID')],
        requestBody: jsonBody({ $ref: '#/components/schemas/Address' }),
        responses: { 200: response('Address updated'), 404: response('Address not found') },
      },
      delete: {
        tags: ['Addresses'], summary: 'Delete a saved address', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'Address UUID')],
        responses: { 200: response('Address deleted'), 404: response('Address not found') },
      },
    },
    '/users/addresses/{id}/default': {
      put: {
        tags: ['Addresses'], summary: 'Set the default address', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'Address UUID')],
        responses: { 200: response('Default address updated'), 404: response('Address not found') },
      },
    },
    '/reviews/products/{productId}': {
      get: { tags: ['Reviews'], summary: 'List product reviews', parameters: [idParameter('productId', 'Product UUID')], responses: { 200: response('Product reviews') } },
      post: { tags: ['Reviews'], summary: 'Add a product review', security: [{ accessCookie: [] }], parameters: [idParameter('productId', 'Product UUID')], requestBody: jsonBody({ type: 'object', required: ['rating', 'comment'], properties: { rating: { type: 'integer', minimum: 1, maximum: 5 }, title: { type: 'string' }, comment: { type: 'string' } } }), responses: { 201: response('Review created') } },
    },
    '/reviews/{id}': {
      put: {
        tags: ['Reviews'], summary: 'Update your product review', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'Review UUID')],
        requestBody: jsonBody({ type: 'object', required: ['rating', 'comment'], properties: { rating: { type: 'integer', minimum: 1, maximum: 5 }, title: { type: 'string' }, comment: { type: 'string', minLength: 20 } } }),
        responses: { 200: response('Review updated'), 404: response('Review not found') },
      },
      delete: {
        tags: ['Reviews'], summary: 'Delete your product review', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'Review UUID')],
        responses: { 200: response('Review deleted'), 404: response('Review not found') },
      },
    },
    '/promo/validate': {
      post: { tags: ['Promotions'], summary: 'Validate a promo code', requestBody: jsonBody({ type: 'object', required: ['code', 'subtotal'], properties: { code: { type: 'string' }, subtotal: { type: 'number' } } }), responses: { 200: response('Promo validation and discount') } },
    },
    '/contact': {
      post: { tags: ['Contact'], summary: 'Submit a contact message', requestBody: jsonBody({ type: 'object', required: ['name', 'email', 'subject', 'message'], properties: { name: { type: 'string' }, email: { type: 'string', format: 'email' }, subject: { type: 'string' }, message: { type: 'string' } } }), responses: { 201: response('Message saved') } },
    },
    '/newsletter': {
      post: { tags: ['Newsletter'], summary: 'Subscribe to newsletter', requestBody: jsonBody({ type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } }), responses: { 201: response('Subscription saved') } },
    },
    '/admin/stats': {
      get: { tags: ['Admin'], summary: 'Get store statistics (admin)', security: [{ accessCookie: [] }], responses: { 200: response('Dashboard statistics') } },
    },
    '/admin/orders': {
      get: { tags: ['Admin'], summary: 'List orders (admin)', security: [{ accessCookie: [] }], parameters: [{ name: 'status', in: 'query', schema: { type: 'string' } }], responses: { 200: response('Orders') } },
    },
    '/admin/orders/{id}/status': {
      put: { tags: ['Admin'], summary: 'Update order status (admin)', security: [{ accessCookie: [] }], parameters: [idParameter('id', 'Order UUID')], requestBody: jsonBody({ type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] }, note: { type: 'string' } } }), responses: { 200: response('Order updated') } },
    },
    '/admin/users': {
      get: { tags: ['Admin'], summary: 'List users (admin)', security: [{ accessCookie: [] }], responses: { 200: response('Users') } },
    },
    '/admin/users/{id}/role': {
      put: {
        tags: ['Admin'], summary: 'Change a user role (admin)', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'User UUID')],
        requestBody: jsonBody({ type: 'object', required: ['role'], properties: { role: { type: 'string', enum: ['customer', 'admin'] } } }),
        responses: { 200: response('User role updated') },
      },
    },
    '/admin/users/{id}': {
      delete: {
        tags: ['Admin'], summary: 'Delete a user (admin)', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'User UUID')],
        responses: { 200: response('User deleted'), 409: response('User has order history') },
      },
    },
    '/admin/messages': {
      get: { tags: ['Admin'], summary: 'List contact messages (admin)', security: [{ accessCookie: [] }], responses: { 200: response('Messages') } },
    },
    '/admin/messages/{id}': {
      put: {
        tags: ['Admin'], summary: 'Update contact message status (admin)', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'Message UUID')],
        requestBody: jsonBody({ type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['new', 'read', 'resolved'] } } }),
        responses: { 200: response('Message updated') },
      },
    },
    '/admin/promocodes': {
      get: { tags: ['Admin'], summary: 'List promo codes (admin)', security: [{ accessCookie: [] }], responses: { 200: response('Promo codes') } },
      post: {
        tags: ['Admin'], summary: 'Create a promo code (admin)', security: [{ accessCookie: [] }],
        requestBody: jsonBody({ type: 'object', required: ['code', 'discountType', 'value'], properties: { code: { type: 'string' }, discountType: { type: 'string', enum: ['percent', 'fixed'] }, value: { type: 'number', minimum: 0 }, minOrder: { type: 'number', minimum: 0 }, expiresAt: { type: 'string', format: 'date-time' }, usageLimit: { type: 'integer', minimum: 1 } } }),
        responses: { 201: response('Promo code created') },
      },
    },
    '/admin/promocodes/{id}': {
      put: {
        tags: ['Admin'], summary: 'Update a promo code (admin)', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'Promo code UUID')],
        requestBody: jsonBody({ type: 'object', properties: { code: { type: 'string' }, discountType: { type: 'string', enum: ['percent', 'fixed'] }, value: { type: 'number', minimum: 0 }, minOrder: { type: 'number', minimum: 0 }, expiresAt: { type: 'string', format: 'date-time', nullable: true }, usageLimit: { type: 'integer', minimum: 1, nullable: true }, isActive: { type: 'boolean' } }, additionalProperties: false }),
        responses: { 200: response('Promo code updated') },
      },
      delete: {
        tags: ['Admin'], summary: 'Delete a promo code (admin)', security: [{ accessCookie: [] }],
        parameters: [idParameter('id', 'Promo code UUID')],
        responses: { 200: response('Promo code deleted') },
      },
    },
  },
};
