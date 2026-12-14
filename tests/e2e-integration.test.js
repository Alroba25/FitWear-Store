const assert = require('node:assert/strict');
const http = require('node:http');
const { describe, it, before, after } = require('node:test');
const path = require('node:path');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { io: createSocketClient } = require('socket.io-client');

const app = require('../src/app');
const connectDB = require('../src/config/database');
const { initSocketServer, closeSocketServer } = require('../src/config/socket');
const User = require('../src/modules/users/user.model');
const Category = require('../src/modules/categories/category.model');
const Product = require('../src/modules/products/product.model');
const ShippingZone = require('../src/modules/shipping/shippingZone.model');
const Cart = require('../src/modules/cart/cart.model');
const Wishlist = require('../src/modules/wishlist/wishlist.model');
const Order = require('../src/modules/orders/order.model');
const Notification = require('../src/modules/notifications/notification.model');
const NotificationOutbox = require('../src/modules/notifications/notificationOutbox.model');
const {
  processPendingOutboxEvents,
} = require('../src/modules/notifications/notificationOutbox.service');
const { SOCKET_EVENTS } = require('../src/modules/notifications/notification.events');

const SHOULD_RUN_LIVE = process.env.RUN_LIVE_E2E === '1';

function extractCookie(setCookieHeader) {
  if (!setCookieHeader) return '';
  const first = Array.isArray(setCookieHeader)
    ? setCookieHeader[0]
    : setCookieHeader;
  return String(first).split(';')[0];
}

describe(
  'Phase 14.10 – Live End-to-End Backend + MongoDB Atlas + Socket.IO Integration',
  { skip: !SHOULD_RUN_LIVE },
  () => {
    const runTag = `e2e_${Date.now()}`;
    let httpServer;
    let baseUrl;

    let customerACookie = '';
    let customerBCookie = '';
    let adminACookie = '';
    let adminBCookie = '';

    const createdUserIds = [];
    let testProductId = null;
    let testOrderId = null;
    const socketsToClose = [];

    async function api(route, { method = 'GET', cookie = '', body } = {}) {
      const res = await fetch(`${baseUrl}${route}`, {
        method,
        headers: {
          ...(body ? { 'content-type': 'application/json' } : {}),
          ...(cookie ? { cookie } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json().catch(() => ({}));
      const setCookie = res.headers.get('set-cookie');
      return { status: res.status, json, cookie: extractCookie(setCookie) };
    }

    function connectLiveSocket(cookie) {
      return new Promise((resolve, reject) => {
        const client = createSocketClient(baseUrl, {
          transports: ['websocket'],
          reconnection: false,
          extraHeaders: { cookie },
        });
        socketsToClose.push(client);
        const timer = setTimeout(() => reject(new Error('Socket connect timeout')), 8000);
        client.once('connect', () => {
          clearTimeout(timer);
          resolve(client);
        });
        client.once('connect_error', (err) => {
          clearTimeout(timer);
          reject(err);
        });
      });
    }

    function waitForNotification(list, type, timeoutMs = 8000) {
      return new Promise((resolve, reject) => {
        const start = Date.now();
        const check = () => {
          const found = list.find((n) => n.type === type);
          if (found) return resolve(found);
          if (Date.now() - start >= timeoutMs) {
            return reject(
              new Error(`Timed out waiting for Socket.IO notification type "${type}"`)
            );
          }
          setTimeout(check, 50);
        };
        check();
      });
    }

    before(async () => {
      await connectDB();
      await Notification.ensureNotificationIndexes();
      await NotificationOutbox.createIndexes();

      httpServer = http.createServer(app);
      initSocketServer(httpServer, { corsOrigin: true });

      await new Promise((resolve) => {
        httpServer.listen(0, '127.0.0.1', () => {
          const { port } = httpServer.address();
          baseUrl = `http://127.0.0.1:${port}`;
          resolve();
        });
      });

      // Create two isolated Admin accounts for multi-admin notification isolation testing
      const hashedPassword = await bcrypt.hash('AdminPass123!', 10);
      const [adminA, adminB] = await User.create([
        {
          name: `Admin A ${runTag}`,
          email: `admina_${runTag}@fitwear.test`,
          password: hashedPassword,
          phone: '01011112222',
          role: 'admin',
          isActive: true,
        },
        {
          name: `Admin B ${runTag}`,
          email: `adminb_${runTag}@fitwear.test`,
          password: hashedPassword,
          phone: '01011113333',
          role: 'admin',
          isActive: true,
        },
      ]);
      createdUserIds.push(adminA._id, adminB._id);

      const loginAdminA = await api('/login', {
        method: 'POST',
        body: { email: adminA.email, password: 'AdminPass123!' },
      });
      const loginAdminB = await api('/login', {
        method: 'POST',
        body: { email: adminB.email, password: 'AdminPass123!' },
      });
      assert.equal(loginAdminA.status, 200);
      assert.equal(loginAdminB.status, 200);
      adminACookie = loginAdminA.cookie;
      adminBCookie = loginAdminB.cookie;

      // Create one isolated test product (stock: 7 -> deducting 2 crosses Low Stock <= 5)
      const activeCategory = await Category.findOne({ isActive: true }).lean();
      assert.ok(activeCategory, 'Expected at least one active category in MongoDB');

      const testProduct = await Product.create({
        name: `E2E Jacket ${runTag}`,
        slug: `e2e-jacket-${runTag}`,
        description: 'Temporary E2E verification garment',
        category: activeCategory._id,
        images: [],
        variants: [
          {
            size: 'M',
            color: 'Black',
            sku: `E2E-${runTag}-M`,
            price: 1500,
            stock: 7,
          },
        ],
        isActive: true,
        isFeatured: false,
      });
      testProductId = testProduct._id;
    });

    after(async () => {
      for (const s of socketsToClose) {
        try {
          s.close();
        } catch {
          // ignore
        }
      }
      await closeSocketServer();
      if (httpServer && httpServer.listening) {
        await new Promise((resolve) => httpServer.close(() => resolve()));
      }

      // Clean up all ephemeral E2E records from MongoDB Atlas
      if (createdUserIds.length > 0) {
        await Notification.deleteMany({ recipient: { $in: createdUserIds } });
        await Cart.deleteMany({ user: { $in: createdUserIds } });
        await Wishlist.deleteMany({ user: { $in: createdUserIds } });
        await Order.deleteMany({ user: { $in: createdUserIds } });
        await User.deleteMany({ _id: { $in: createdUserIds } });
      }
      if (testOrderId) {
        await NotificationOutbox.deleteMany({
          eventKey: { $regex: testOrderId.toString() },
        });
      }
      if (createdUserIds.length > 0) {
        await NotificationOutbox.deleteMany({
          eventKey: {
            $in: createdUserIds.map((id) => `customer_registered:${id}`),
          },
        });
      }
      if (testProductId) {
        await Product.deleteOne({ _id: testProductId });
      }

      await mongoose.disconnect();
    });

    it('runs full Customer + Admin lifecycle: Auth, Wishlist, Cart, Checkout, Approval, Stock, Cancellation & Real-Time Socket.IO Isolation', async () => {
      // 1. Register Customer A & Customer B
      const regA = await api('/register', {
        method: 'POST',
        body: {
          name: `Customer A ${runTag}`,
          email: `custa_${runTag}@fitwear.test`,
          password: 'UserPass123!',
          phone: '01099990001',
        },
      });
      const regB = await api('/register', {
        method: 'POST',
        body: {
          name: `Customer B ${runTag}`,
          email: `custb_${runTag}@fitwear.test`,
          password: 'UserPass123!',
          phone: '01099990002',
        },
      });
      assert.equal(regA.status, 201);
      assert.equal(regB.status, 201);
      createdUserIds.push(
        new mongoose.Types.ObjectId(regA.json.data.user.id),
        new mongoose.Types.ObjectId(regB.json.data.user.id)
      );

      // Login both customers
      const loginA = await api('/login', {
        method: 'POST',
        body: { email: `custa_${runTag}@fitwear.test`, password: 'UserPass123!' },
      });
      const loginB = await api('/login', {
        method: 'POST',
        body: { email: `custb_${runTag}@fitwear.test`, password: 'UserPass123!' },
      });
      assert.equal(loginA.status, 200);
      assert.equal(loginB.status, 200);
      customerACookie = loginA.cookie;
      customerBCookie = loginB.cookie;

      // Verify /me and Admin route protection (Customer A -> 403 on GET /orders)
      const meA = await api('/me', { cookie: customerACookie });
      assert.equal(meA.status, 200);
      assert.equal('password' in meA.json.data.user, false);

      const forbiddenAdminOrders = await api('/orders', { cookie: customerACookie });
      assert.equal(forbiddenAdminOrders.status, 403);

      // 2. Wishlist Add, Duplicate Idempotency, Account Isolation & Remove
      const wishAdd1 = await api('/wishlist/items', {
        method: 'POST',
        cookie: customerACookie,
        body: { productId: testProductId.toString() },
      });
      assert.equal(wishAdd1.status, 200);
      assert.equal(wishAdd1.json.data.wishlist.items.length, 1);

      const wishAddDup = await api('/wishlist/items', {
        method: 'POST',
        cookie: customerACookie,
        body: { productId: testProductId.toString() },
      });
      assert.equal(wishAddDup.status, 200);
      assert.equal(wishAddDup.json.data.wishlist.items.length, 1);

      const wishB = await api('/wishlist', { cookie: customerBCookie });
      assert.equal(wishB.status, 200);
      assert.equal(wishB.json.data.wishlist.items.length, 0);

      const wishRemove = await api(`/wishlist/items/${testProductId}`, {
        method: 'DELETE',
        cookie: customerACookie,
      });
      assert.equal(wishRemove.status, 200);
      assert.equal(wishRemove.json.data.wishlist.items.length, 0);

      // 3. Connect Real Socket.IO clients for Customer A, Admin A, and Admin B
      const [custSocket, adminASocket, adminBSocket] = await Promise.all([
        connectLiveSocket(customerACookie),
        connectLiveSocket(adminACookie),
        connectLiveSocket(adminBCookie),
      ]);

      const custEvents = [];
      const adminAEvents = [];
      const adminBEvents = [];
      custSocket.on(SOCKET_EVENTS.NOTIFICATION_NEW, (p) => custEvents.push(p.notification));
      adminASocket.on(SOCKET_EVENTS.NOTIFICATION_NEW, (p) => adminAEvents.push(p.notification));
      adminBSocket.on(SOCKET_EVENTS.NOTIFICATION_NEW, (p) => adminBEvents.push(p.notification));

      // 4. Add to Cart & Checkout
      const prodDoc = await Product.findById(testProductId).lean();
      const variantId = prodDoc.variants[0]._id.toString();
      const shippingZone = await ShippingZone.findOne({ isActive: true }).lean();
      assert.ok(shippingZone, 'Expected at least one active shipping zone');

      const cartAdd = await api('/cart/items', {
        method: 'POST',
        cookie: customerACookie,
        body: { productId: testProductId.toString(), variantId, quantity: 2 },
      });
      assert.equal(cartAdd.status, 200);

      const checkoutRes = await api('/orders', {
        method: 'POST',
        cookie: customerACookie,
        body: {
          shippingZoneId: shippingZone._id.toString(),
          shippingAddress: {
            fullName: 'Customer A E2E',
            phone: '01099990001',
            governorate: shippingZone.governorate,
            city: 'Nasr City',
            street: '10 Makram Ebeid St',
            building: '12',
          },
        },
      });
      assert.equal(checkoutRes.status, 201);
      const order = checkoutRes.json.data.order;
      testOrderId = order._id;
      assert.equal(order.status, 'pending');
      assert.equal(order.inventoryDeducted, false);
      assert.equal(order.totalPrice, 3000 + shippingZone.shippingCost);

      // Customer B cannot view Customer A's order
      const crossOrder = await api(`/orders/${testOrderId}`, { cookie: customerBCookie });
      assert.equal(crossOrder.status, 403);

      // Wait for real-time Socket.IO delivery triggered by the Transactional Outbox
      await processPendingOutboxEvents();
      await Promise.all([
        waitForNotification(custEvents, 'order_placed'),
        waitForNotification(adminAEvents, 'admin_new_order'),
        waitForNotification(adminBEvents, 'admin_new_order'),
      ]);

      // 5. Admin A Approves Order -> Atomic stock deduction (7 -> 5) + Low Stock Alert
      const approveRes = await api(`/orders/${testOrderId}/approve`, {
        method: 'PATCH',
        cookie: adminACookie,
      });
      assert.equal(approveRes.status, 200);
      assert.equal(approveRes.json.data.order.status, 'approved');
      assert.equal(approveRes.json.data.order.inventoryDeducted, true);

      const afterApproveProd = await Product.findById(testProductId).lean();
      assert.equal(afterApproveProd.variants[0].stock, 5);

      await processPendingOutboxEvents();
      await Promise.all([
        waitForNotification(custEvents, 'order_approved'),
        waitForNotification(adminAEvents, 'admin_low_stock'),
        waitForNotification(adminBEvents, 'admin_low_stock'),
      ]);

      // 6. Per-Admin Notification Read Isolation (Admin A reads -> Admin B stays unread)
      const adminANotifs = await api('/notifications', { cookie: adminACookie });
      const adminBNotifs = await api('/notifications', { cookie: adminBCookie });
      const adminANewOrder = adminANotifs.json.data.notifications.find(
        (n) => n.type === 'admin_new_order'
      );
      const adminBNewOrder = adminBNotifs.json.data.notifications.find(
        (n) => n.type === 'admin_new_order'
      );
      assert.ok(adminANewOrder && adminBNewOrder);
      assert.notEqual(adminANewOrder.id, adminBNewOrder.id);

      const markReadA = await api(`/notifications/${adminANewOrder.id}/read`, {
        method: 'PATCH',
        cookie: adminACookie,
      });
      assert.equal(markReadA.status, 200);
      assert.equal(markReadA.json.data.notification.isRead, true);

      // Admin B's copy must remain unread!
      const adminBNotifsAfter = await api('/notifications', { cookie: adminBCookie });
      const adminBCopyAfter = adminBNotifsAfter.json.data.notifications.find(
        (n) => n.id === adminBNewOrder.id
      );
      assert.equal(adminBCopyAfter.isRead, false);

      // 7. Admin A Cancels Approved Order -> Atomic stock restoration (5 -> 7)
      const cancelRes = await api(`/orders/${testOrderId}/cancel`, {
        method: 'PATCH',
        cookie: adminACookie,
        body: { cancellationReason: 'E2E stock restoration check' },
      });
      assert.equal(cancelRes.status, 200);
      assert.equal(cancelRes.json.data.order.status, 'cancelled');
      assert.equal(cancelRes.json.data.order.inventoryRestored, true);

      const afterCancelProd = await Product.findById(testProductId).lean();
      assert.equal(afterCancelProd.variants[0].stock, 7);

      // 8. Public Global Settings exposes zero sensitive fields
      const publicSettings = await api('/settings/public');
      assert.equal(publicSettings.status, 200);
      assert.equal('updatedBy' in publicSettings.json.data.settings, false);
      assert.equal('notifications' in publicSettings.json.data.settings, false);
    });
  }
);
