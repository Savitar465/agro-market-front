import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import dataSource from './data-source';
import { User } from '../../users/entities/user.entity';
import { Seller } from '../../sellers/entities/seller.entity';
import { SellerVerificationStatus } from '../../sellers/entities/seller-verification-status.enum';
import { Product } from '../../products/entities/product.entity';
import { ProductStatus } from '../../products/entities/product-status.enum';
import { Cart } from '../../cart/entities/cart.entity';
import { CartItem } from '../../cart/entities/cart-item.entity';
import { CartStatus } from '../../cart/entities/cart-status.enum';
import { Payment } from '../../payments/entities/payment.entity';
import {
  PaymentMethod,
  PaymentStatus,
} from '../../payments/entities/payment-status.enum';
import { Order } from '../../orders/entities/order.entity';
import { OrderItem } from '../../orders/entities/order-item.entity';
import { OrderStatus } from '../../orders/entities/order-status.enum';
import { Review } from '../../reviews/entities/review.entity';
import { Favorite } from '../../favorites/entities/favorite.entity';
import { Role } from '../../auth/rbac/role.enum';

/**
 * Demo dataset layered on top of `npm run seed`.
 *
 * The base seed only creates the minimum (3 users / 3 sellers / 6 products),
 * which leaves orders, reviews, favorites and every analytics view empty. This
 * script fills those in with a coherent, backdated history so the demand
 * analysis, recommendations, seller dashboard and admin overview all have real
 * numbers to show. It is idempotent: re-running skips whatever already exists.
 */
const AUDIT = 'seed-demo';

/** Fixed "now" for the whole run so backdated history stays reproducible. */
const NOW = new Date();

function daysAgo(days: number): Date {
  return new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);
}

function requirePassword(envVar: string): string {
  const value = process.env[envVar];
  if (!value) {
    throw new Error(
      `Missing required env var ${envVar}. Set it in your .env file before seeding.`,
    );
  }
  return value;
}

async function seedDemo() {
  await dataSource.initialize();
  console.log('DataSource initialized — seeding demo data...');

  const userRepo = dataSource.getRepository(User);
  const sellerRepo = dataSource.getRepository(Seller);
  const productRepo = dataSource.getRepository(Product);
  const cartRepo = dataSource.getRepository(Cart);
  const cartItemRepo = dataSource.getRepository(CartItem);
  const paymentRepo = dataSource.getRepository(Payment);
  const orderRepo = dataSource.getRepository(Order);
  const reviewRepo = dataSource.getRepository(Review);
  const favoriteRepo = dataSource.getRepository(Favorite);

  // ---- Extra users ----------------------------------------------------------
  const buyerPassword = requirePassword('SEED_USER_PASSWORD');
  const sellerPassword = requirePassword('SEED_SELLER_PASSWORD');

  const usersSeed = [
    {
      name: 'María González',
      username: 'maria',
      email: 'maria@example.com',
      password: buyerPassword,
      roles: [Role.User],
    },
    {
      name: 'Carlos Pérez',
      username: 'carlos',
      email: 'carlos@example.com',
      password: buyerPassword,
      roles: [Role.User],
    },
    {
      name: 'Lucía Fernández',
      username: 'lucia',
      email: 'lucia@example.com',
      password: buyerPassword,
      roles: [Role.User],
    },
    {
      name: 'Valle Verde Orgánico',
      username: 'valle_verde',
      email: 'contacto@valleverde.com',
      password: sellerPassword,
      roles: [Role.Seller],
    },
  ];

  for (const u of usersSeed) {
    const existing = await userRepo.findOne({ where: { username: u.username } });
    if (existing) {
      console.log(`  user "${u.username}" already exists — skipping`);
      continue;
    }
    const password = await bcrypt.hash(u.password, await bcrypt.genSalt());
    await userRepo.save(
      userRepo.create({ ...u, password, createdBy: AUDIT, lastChangedBy: AUDIT }),
    );
    console.log(`  created user "${u.username}"`);
  }

  const users: Record<string, User> = {};
  for (const username of ['juan', 'maria', 'carlos', 'lucia', 'valle_verde']) {
    const found = await userRepo.findOne({ where: { username } });
    if (found) users[username] = found;
  }

  // ---- Sellers: profile copy, verification, one extra storefront ------------
  const sellerProfiles: Array<{
    name: string;
    patch: Partial<Seller>;
  }> = [
    {
      name: 'Granja El Sol',
      patch: {
        region: 'Mendoza',
        since: 1998,
        story:
          'Tres generaciones cultivando en el pie de monte mendocino. Trabajamos con riego por goteo y compost propio para cuidar el suelo y el agua.',
        practices: ['Sin agroquímicos', 'Riego por goteo', 'Compost propio'],
        tags: ['Familiar', 'Tradicional'],
        verificationStatus: SellerVerificationStatus.VERIFIED,
        verifiedAt: daysAgo(200),
      },
    },
    {
      name: 'Huerta Orgánica La Esperanza',
      patch: {
        region: 'Córdoba',
        since: 2012,
        story:
          'Una huerta agroecológica que abastece ferias barriales. Todo se cosecha el mismo día del reparto.',
        practices: ['Agroecología', 'Cosecha diaria', 'Semilla nativa'],
        tags: ['Orgánico', 'Agroecológico'],
        verificationStatus: SellerVerificationStatus.VERIFIED,
        verifiedAt: daysAgo(120),
      },
    },
    {
      name: 'Finca Los Andes',
      patch: {
        region: 'San Juan',
        since: 2005,
        story:
          'Frutales de altura en el valle de Tulum. Nos especializamos en uva y manzana de cosecha tardía.',
        practices: ['Cosecha manual', 'Poda selectiva'],
        tags: ['Frutales', 'Altura'],
        verificationStatus: SellerVerificationStatus.VERIFIED,
        verifiedAt: daysAgo(90),
      },
    },
  ];

  for (const { name, patch } of sellerProfiles) {
    const seller = await sellerRepo.findOne({ where: { name } });
    if (!seller) {
      console.log(`  seller "${name}" not found (run \`npm run seed\` first)`);
      continue;
    }
    if (seller.region) {
      console.log(`  seller "${name}" already enriched — skipping`);
      continue;
    }
    Object.assign(seller, patch, { lastChangedBy: AUDIT });
    await sellerRepo.save(seller);
    console.log(`  enriched seller "${name}"`);
  }

  // A fourth storefront left PENDING so the admin verification queue is testable.
  let valleVerde = await sellerRepo.findOne({
    where: { name: 'Valle Verde Orgánico' },
  });
  if (!valleVerde) {
    valleVerde = await sellerRepo.save(
      sellerRepo.create({
        name: 'Valle Verde Orgánico',
        location: 'Tarija, Bolivia',
        region: 'Tarija',
        since: 2019,
        story:
          'Productores jóvenes del valle central de Tarija. Vendemos directo del campo, sin intermediarios.',
        practices: ['Sin agroquímicos', 'Venta directa'],
        tags: ['Orgánico', 'Joven'],
        coords: { lat: -21.5355, lng: -64.7296 },
        userId: users['valle_verde']?.id,
        verificationStatus: SellerVerificationStatus.PENDING,
        createdBy: AUDIT,
        lastChangedBy: AUDIT,
      }),
    );
    console.log('  created seller "Valle Verde Orgánico" (PENDING)');
  }

  const allSellers = await sellerRepo.find();
  const sellerByName: Record<string, Seller> = {};
  for (const s of allSellers) sellerByName[s.name] = s;

  // ---- Extra products -------------------------------------------------------
  const productsSeed: Array<{
    name: string;
    price: number;
    unit: string;
    image: string;
    description: string;
    category: string;
    stock: number;
    rating: number;
    season?: string;
    featured?: boolean;
    status?: ProductStatus;
    sellerName: string;
  }> = [
    {
      name: 'Papas Andinas',
      price: 700,
      unit: 'kg',
      image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655',
      description: 'Papa de altura, ideal para horno y guisos.',
      category: 'Verduras',
      stock: 300,
      rating: 4.5,
      sellerName: 'Granja El Sol',
    },
    {
      name: 'Cebolla Morada',
      price: 550,
      unit: 'kg',
      image: 'https://images.unsplash.com/photo-1508747703725-719777637510',
      description: 'Cebolla morada de sabor suave, cosecha reciente.',
      category: 'Verduras',
      stock: 180,
      rating: 4.2,
      sellerName: 'Huerta Orgánica La Esperanza',
    },
    {
      name: 'Duraznos de Estación',
      price: 1400,
      unit: 'kg',
      image: 'https://images.unsplash.com/photo-1629828874514-d71ba2ffdc95',
      description: 'Duraznos jugosos cosechados en su punto justo.',
      category: 'Frutas',
      stock: 70,
      rating: 4.7,
      season: 'Verano',
      featured: true,
      sellerName: 'Finca Los Andes',
    },
    {
      name: 'Naranjas de Jugo',
      price: 900,
      unit: 'kg',
      image: 'https://images.unsplash.com/photo-1547514701-42782101795e',
      description: 'Naranjas dulces, perfectas para exprimir.',
      category: 'Frutas',
      stock: 250,
      rating: 4.4,
      season: 'Invierno',
      sellerName: 'Valle Verde Orgánico',
    },
    {
      name: 'Queso Criollo',
      price: 4200,
      unit: 'horma 1kg',
      image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d',
      description: 'Queso artesanal de leche de vaca, maduración 30 días.',
      category: 'Lácteos',
      stock: 40,
      rating: 4.9,
      featured: true,
      sellerName: 'Granja El Sol',
    },
    {
      name: 'Huevos de Campo',
      price: 2200,
      unit: 'maple 30u',
      image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f',
      description: 'Huevos de gallinas libres, recolectados a diario.',
      category: 'Granja',
      stock: 60,
      rating: 4.8,
      sellerName: 'Huerta Orgánica La Esperanza',
    },
    {
      name: 'Harina de Maíz',
      price: 950,
      unit: 'bolsa 1kg',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff',
      description: 'Molienda propia de maíz amarillo, sin aditivos.',
      category: 'Almacén',
      stock: 130,
      rating: 4.3,
      sellerName: 'Valle Verde Orgánico',
    },
    {
      name: 'Dulce de Membrillo',
      price: 2800,
      unit: 'pan 500g',
      image: 'https://images.unsplash.com/photo-1571506165871-ee72a35bc9d4',
      description: 'Dulce artesanal cocido a leña, receta de la casa.',
      category: 'Almacén',
      stock: 35,
      rating: 4.6,
      season: 'Otoño',
      sellerName: 'Finca Los Andes',
    },
    {
      name: 'Espinaca Fresca',
      price: 500,
      unit: 'atado',
      image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb',
      description: 'Hoja tierna de espinaca, cosecha del día.',
      category: 'Verduras',
      stock: 90,
      rating: 4.1,
      sellerName: 'Huerta Orgánica La Esperanza',
    },
    {
      name: 'Nueces Peladas',
      price: 5200,
      unit: 'bolsa 500g',
      image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46',
      description: 'Nuez mariposa pelada a mano, cosecha del año.',
      category: 'Almacén',
      stock: 0,
      rating: 4.5,
      status: ProductStatus.Suspended,
      sellerName: 'Granja El Sol',
    },
  ];

  for (const p of productsSeed) {
    const existing = await productRepo.findOne({ where: { name: p.name } });
    if (existing) {
      console.log(`  product "${p.name}" already exists — skipping`);
      continue;
    }
    const { sellerName, ...rest } = p;
    await productRepo.save(
      productRepo.create({
        ...rest,
        seller: sellerByName[sellerName],
        createdBy: AUDIT,
        lastChangedBy: AUDIT,
      }),
    );
    console.log(`  created product "${p.name}"`);
  }

  const allProducts = await productRepo.find();
  const productByName: Record<string, Product> = {};
  for (const p of allProducts) productByName[p.name] = p;

  // ---- Purchase history -----------------------------------------------------
  // Each entry becomes: purchased cart -> paid payment -> order with items,
  // backdated so the demand trend spans several months.
  const alreadySeeded = await orderRepo.count({ where: { createdBy: AUDIT } });
  if (alreadySeeded > 0) {
    console.log(`  ${alreadySeeded} demo orders already exist — skipping`);
  } else {
    const ordersSeed: Array<{
      username: string;
      daysAgo: number;
      status: OrderStatus;
      method: PaymentMethod;
      lines: Array<{ product: string; qty: number }>;
    }> = [
      {
        username: 'juan',
        daysAgo: 150,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.CARD,
        lines: [
          { product: 'Tomates Frescos', qty: 3 },
          { product: 'Lechuga Criolla', qty: 2 },
        ],
      },
      {
        username: 'juan',
        daysAgo: 118,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.CARD,
        lines: [
          { product: 'Manzanas Rojas', qty: 4 },
          { product: 'Miel Pura', qty: 1 },
        ],
      },
      {
        username: 'juan',
        daysAgo: 62,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.QR,
        lines: [
          { product: 'Tomates Frescos', qty: 2 },
          { product: 'Zanahorias', qty: 3 },
          { product: 'Queso Criollo', qty: 1 },
        ],
      },
      {
        username: 'juan',
        daysAgo: 9,
        status: OrderStatus.SHIPPED,
        method: PaymentMethod.CARD,
        lines: [
          { product: 'Duraznos de Estación', qty: 2 },
          { product: 'Huevos de Campo', qty: 1 },
        ],
      },
      {
        username: 'maria',
        daysAgo: 135,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.CARD,
        lines: [
          { product: 'Uvas Malbec', qty: 3 },
          { product: 'Manzanas Rojas', qty: 2 },
        ],
      },
      {
        username: 'maria',
        daysAgo: 88,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.QR,
        lines: [
          { product: 'Queso Criollo', qty: 2 },
          { product: 'Dulce de Membrillo', qty: 1 },
          { product: 'Nueces Peladas', qty: 1 },
        ],
      },
      {
        username: 'maria',
        daysAgo: 31,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.CASH,
        lines: [
          { product: 'Papas Andinas', qty: 5 },
          { product: 'Cebolla Morada', qty: 2 },
        ],
      },
      {
        username: 'maria',
        daysAgo: 4,
        status: OrderStatus.PROCESSING,
        method: PaymentMethod.CARD,
        lines: [
          { product: 'Naranjas de Jugo', qty: 4 },
          { product: 'Espinaca Fresca', qty: 2 },
        ],
      },
      {
        username: 'carlos',
        daysAgo: 96,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.CARD,
        lines: [
          { product: 'Tomates Frescos', qty: 4 },
          { product: 'Papas Andinas', qty: 3 },
        ],
      },
      {
        username: 'carlos',
        daysAgo: 47,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.QR,
        lines: [
          { product: 'Miel Pura', qty: 2 },
          { product: 'Harina de Maíz', qty: 3 },
        ],
      },
      {
        username: 'carlos',
        daysAgo: 15,
        status: OrderStatus.PAID,
        method: PaymentMethod.CARD,
        lines: [
          { product: 'Huevos de Campo', qty: 2 },
          { product: 'Queso Criollo', qty: 1 },
          { product: 'Espinaca Fresca', qty: 1 },
        ],
      },
      {
        username: 'lucia',
        daysAgo: 73,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.CARD,
        lines: [
          { product: 'Lechuga Criolla', qty: 3 },
          { product: 'Zanahorias', qty: 2 },
          { product: 'Espinaca Fresca', qty: 2 },
        ],
      },
      {
        username: 'lucia',
        daysAgo: 22,
        status: OrderStatus.DELIVERED,
        method: PaymentMethod.CASH,
        lines: [
          { product: 'Uvas Malbec', qty: 2 },
          { product: 'Duraznos de Estación', qty: 3 },
        ],
      },
      {
        username: 'lucia',
        daysAgo: 2,
        status: OrderStatus.PENDING_PAYMENT,
        method: PaymentMethod.CARD,
        lines: [{ product: 'Naranjas de Jugo', qty: 2 }],
      },
    ];

    let seq = 1000;
    for (const o of ordersSeed) {
      const buyer = users[o.username];
      if (!buyer) {
        console.log(`  no user "${o.username}" — skipping order`);
        continue;
      }
      const placedAt = daysAgo(o.daysAgo);
      const paid = o.status !== OrderStatus.PENDING_PAYMENT;

      const lines = o.lines
        .map((l) => ({ product: productByName[l.product], qty: l.qty }))
        .filter((l) => !!l.product);
      if (!lines.length) continue;

      const total = lines.reduce(
        (sum, l) => sum + Number(l.product.price) * l.qty,
        0,
      );
      const itemCount = lines.reduce((sum, l) => sum + l.qty, 0);

      // Cart (already purchased) + its items.
      const cart = await cartRepo.save(
        cartRepo.create({
          user: buyer,
          status: paid ? CartStatus.PURCHASED : CartStatus.OPEN,
          total,
          purchasedAt: paid ? placedAt : null,
          createdBy: AUDIT,
          lastChangedBy: AUDIT,
        }),
      );
      for (const l of lines) {
        await cartItemRepo.save(
          cartItemRepo.create({
            cart,
            product: l.product,
            quantity: l.qty,
            unitPrice: Number(l.product.price),
            totalPrice: Number(l.product.price) * l.qty,
            createdBy: AUDIT,
            lastChangedBy: AUDIT,
          }),
        );
      }

      const payment = await paymentRepo.save(
        paymentRepo.create({
          userId: buyer.id,
          cartId: cart.id,
          provider: o.method === PaymentMethod.CASH ? 'cash' : 'stripe',
          method: o.method,
          status: paid ? PaymentStatus.PAID : PaymentStatus.PENDING,
          amount: total,
          currency: 'usd',
          paidAt: paid ? placedAt : null,
          createdBy: AUDIT,
          lastChangedBy: AUDIT,
        }),
      );

      const order = await orderRepo.save(
        orderRepo.create({
          userId: buyer.id,
          cartId: cart.id,
          paymentId: payment.id,
          orderNumber: `AGM-DEMO-${seq++}`,
          status: o.status,
          subtotal: total,
          total,
          currency: 'usd',
          itemCount,
          shipping: {
            email: buyer.email,
            firstName: buyer.name?.split(' ')[0],
            lastName: buyer.name?.split(' ').slice(1).join(' '),
            address: 'Av. San Martín 1234',
            city: 'Mendoza',
            postalCode: '5500',
          },
          paidAt: paid ? placedAt : null,
          estimatedDeliveryAt: new Date(
            placedAt.getTime() + 2 * 24 * 60 * 60 * 1000,
          ),
          createdBy: AUDIT,
          lastChangedBy: AUDIT,
          items: lines.map((l) => ({
            productId: l.product.id,
            sellerId: l.product.sellerId ?? null,
            productName: l.product.name,
            unit: l.product.unit ?? null,
            image: l.product.image,
            unitPrice: Number(l.product.price),
            quantity: l.qty,
            totalPrice: Number(l.product.price) * l.qty,
            createdBy: AUDIT,
            lastChangedBy: AUDIT,
          })) as OrderItem[],
        }),
      );

      // @CreateDateColumn is written by the DB on insert, so backdate the
      // history explicitly — every analytics query buckets on createDateTime.
      await dataSource.query(
        `UPDATE "order" SET "createDateTime" = $1, "lastChangedDateTime" = $1 WHERE id = $2`,
        [placedAt, order.id],
      );
      await dataSource.query(
        `UPDATE "order_item" SET "createDateTime" = $1 WHERE "orderId" = $2`,
        [placedAt, order.id],
      );
      await dataSource.query(
        `UPDATE "cart" SET "createDateTime" = $1 WHERE id = $2`,
        [placedAt, cart.id],
      );
      await dataSource.query(
        `UPDATE "payment" SET "createDateTime" = $1 WHERE id = $2`,
        [placedAt, payment.id],
      );

      console.log(
        `  created order ${order.orderNumber} (${o.username}, ${o.status}, ${o.daysAgo}d ago)`,
      );
    }
  }

  // ---- Reviews --------------------------------------------------------------
  const reviewsSeed: Array<{
    username: string;
    product: string;
    rating: number;
    comment: string;
  }> = [
    {
      username: 'juan',
      product: 'Tomates Frescos',
      rating: 5,
      comment: 'Llegaron impecables y con muchísimo sabor. Repito seguro.',
    },
    {
      username: 'juan',
      product: 'Miel Pura',
      rating: 5,
      comment: 'La mejor miel que probé, se nota que es artesanal.',
    },
    {
      username: 'juan',
      product: 'Queso Criollo',
      rating: 4,
      comment: 'Muy rico, aunque me hubiera gustado un poco más maduro.',
    },
    {
      username: 'maria',
      product: 'Uvas Malbec',
      rating: 5,
      comment: 'Dulcísimas y bien frescas. Excelente empaque.',
    },
    {
      username: 'maria',
      product: 'Queso Criollo',
      rating: 5,
      comment: 'Calidad de campo, tal cual lo describen.',
    },
    {
      username: 'maria',
      product: 'Papas Andinas',
      rating: 4,
      comment: 'Muy buenas para horno. Vinieron algunas chicas.',
    },
    {
      username: 'carlos',
      product: 'Tomates Frescos',
      rating: 4,
      comment: 'Buen producto, la entrega tardó un día más de lo previsto.',
    },
    {
      username: 'carlos',
      product: 'Harina de Maíz',
      rating: 5,
      comment: 'Rinde muchísimo y el sabor es totalmente distinto al de super.',
    },
    {
      username: 'carlos',
      product: 'Miel Pura',
      rating: 5,
      comment: 'Segunda compra, siempre consistente.',
    },
    {
      username: 'lucia',
      product: 'Lechuga Criolla',
      rating: 4,
      comment: 'Fresca y crocante, ideal para ensaladas.',
    },
    {
      username: 'lucia',
      product: 'Duraznos de Estación',
      rating: 5,
      comment: 'Perfectos de punto, dulces y jugosos.',
    },
    {
      username: 'lucia',
      product: 'Zanahorias',
      rating: 3,
      comment: 'Correctas, pero esperaba un tamaño más parejo.',
    },
  ];

  for (const r of reviewsSeed) {
    const user = users[r.username];
    const product = productByName[r.product];
    if (!user || !product) continue;
    const existing = await reviewRepo.findOne({
      where: { userId: user.id, productId: product.id },
    });
    if (existing) {
      console.log(`  review ${r.username}/${r.product} exists — skipping`);
      continue;
    }
    await reviewRepo.save(
      reviewRepo.create({
        userId: user.id,
        productId: product.id,
        sellerId: product.sellerId ?? null,
        rating: r.rating,
        comment: r.comment,
        authorName: user.name,
        createdBy: AUDIT,
        lastChangedBy: AUDIT,
      }),
    );
    console.log(`  created review ${r.username} -> ${r.product}`);
  }

  // Keep the denormalized product rating in step with the reviews just added.
  await dataSource.query(
    `UPDATE product p
        SET rating = ROUND(agg.avg_rating::numeric, 1)
       FROM (SELECT "productId", AVG(rating) AS avg_rating
               FROM review GROUP BY "productId") agg
      WHERE p.id = agg."productId"`,
  );

  // ---- Favorites ------------------------------------------------------------
  const favoritesSeed: Array<{ username: string; products: string[] }> = [
    { username: 'juan', products: ['Miel Pura', 'Queso Criollo', 'Uvas Malbec'] },
    {
      username: 'maria',
      products: ['Duraznos de Estación', 'Dulce de Membrillo', 'Huevos de Campo'],
    },
    { username: 'carlos', products: ['Tomates Frescos', 'Harina de Maíz'] },
    { username: 'lucia', products: ['Espinaca Fresca', 'Naranjas de Jugo'] },
  ];

  for (const f of favoritesSeed) {
    const user = users[f.username];
    if (!user) continue;
    for (const name of f.products) {
      const product = productByName[name];
      if (!product) continue;
      const existing = await favoriteRepo.findOne({
        where: { userId: user.id, productId: product.id },
      });
      if (existing) continue;
      await favoriteRepo.save(
        favoriteRepo.create({
          userId: user.id,
          productId: product.id,
          createdBy: AUDIT,
          lastChangedBy: AUDIT,
        }),
      );
      console.log(`  favorited ${name} for ${f.username}`);
    }
  }

  await dataSource.destroy();
  console.log('Demo seeding complete.');
}

seedDemo().catch((err) => {
  console.error('Demo seeding failed:', err);
  process.exit(1);
});
