const assert = require('node:assert/strict');
const { describe, it, beforeEach, afterEach } = require('node:test');
const mongoose = require('mongoose');
const Wishlist = require('../src/modules/wishlist/wishlist.model');
const Product = require('../src/modules/products/product.model');
const wishlistService = require('../src/modules/wishlist/wishlist.service');
const {
  addWishlistItemSchema,
  wishlistProductIdParamSchema,
} = require('../src/modules/wishlist/wishlist.validation');
const authenticate = require('../src/middlewares/auth.middleware');

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('Backend Wishlist Module – Model, Validation, Service & Security', () => {
  const originalWishlistFindOne = Wishlist.findOne;
  const originalWishlistCreate = Wishlist.create;
  const originalProductFindById = Product.findById;

  let storeByUser;
  let productsById;

  const userA = new mongoose.Types.ObjectId().toString();
  const userB = new mongoose.Types.ObjectId().toString();
  const prodActiveId = new mongoose.Types.ObjectId().toString();
  const prodSecondId = new mongoose.Types.ObjectId().toString();
  const prodInactiveId = new mongoose.Types.ObjectId().toString();
  const prodDeletedId = new mongoose.Types.ObjectId().toString();

  beforeEach(() => {
    storeByUser = new Map();
    productsById = new Map([
      [
        prodActiveId,
        {
          _id: new mongoose.Types.ObjectId(prodActiveId),
          name: 'Tailored Linen Trench Coat',
          slug: 'tailored-linen-trench-coat',
          description: 'Linen trench coat',
          category: { _id: new mongoose.Types.ObjectId(), name: 'Women', slug: 'women' },
          images: [{ url: '/images/home/product-linen-trench.jpg', alt: 'Trench' }],
          variants: [
            {
              _id: new mongoose.Types.ObjectId(),
              size: 'M',
              color: 'Warm Sand',
              colorCode: '#E8E1D8',
              price: 3450,
              stock: 8,
              sku: 'FW-WMN-001-M-SND',
            },
          ],
          discount: { type: 'percentage', value: 10, isActive: true },
          isFeatured: true,
          isActive: true,
        },
      ],
      [
        prodSecondId,
        {
          _id: new mongoose.Types.ObjectId(prodSecondId),
          name: 'Structured Wool Overshirt',
          slug: 'structured-wool-overshirt',
          description: 'Wool overshirt',
          category: { _id: new mongoose.Types.ObjectId(), name: 'Men', slug: 'men' },
          images: [{ url: '/images/home/product-wool-overshirt.jpg', alt: 'Overshirt' }],
          variants: [
            {
              _id: new mongoose.Types.ObjectId(),
              size: 'L',
              color: 'Charcoal',
              colorCode: '#222222',
              price: 2450,
              stock: 5,
              sku: 'FW-MEN-001-L-CHR',
            },
          ],
          discount: null,
          isFeatured: false,
          isActive: true,
        },
      ],
      [
        prodInactiveId,
        {
          _id: new mongoose.Types.ObjectId(prodInactiveId),
          name: 'Archived Coat',
          slug: 'archived-coat',
          images: [],
          variants: [],
          isActive: false,
        },
      ],
    ]);

    Product.findById = (id) => ({
      select: () => ({
        lean: async () => productsById.get(id.toString()) || null,
      }),
    });

    Wishlist.findOne = (query) => {
      const uid = query.user.toString();
      const doc = storeByUser.get(uid) || null;
      const makePopulated = () => {
        if (!doc) return null;
        return {
          user: doc.user,
          items: doc.items.map((entry) => ({
            product: productsById.get(entry.product.toString()) || null,
            addedAt: entry.addedAt,
          })),
        };
      };

      const promise = Promise.resolve(doc);
      promise.populate = async () => makePopulated();
      return promise;
    };

    Wishlist.create = async (payload) => {
      const uid = payload.user.toString();
      const doc = {
        user: payload.user,
        items: [...payload.items],
        async save() {
          storeByUser.set(uid, this);
          return this;
        },
      };
      storeByUser.set(uid, doc);
      return doc;
    };
  });

  afterEach(() => {
    Wishlist.findOne = originalWishlistFindOne;
    Wishlist.create = originalWishlistCreate;
    Product.findById = originalProductFindById;
  });

  it('defines one-to-one unique user index and product reference schema without storing prices', () => {
    assert.equal(Wishlist.schema.path('user').options.unique, true);
    const itemPaths = Wishlist.schema.path('items').schema.paths;
    assert.ok(itemPaths.product);
    assert.equal(itemPaths.price, undefined);
  });

  it('validates productId format strictly in body and params', () => {
    assert.equal(addWishlistItemSchema.safeParse({ productId: 'bad-id' }).success, false);
    assert.equal(addWishlistItemSchema.safeParse({ productId: prodActiveId }).success, true);
    assert.equal(
      wishlistProductIdParamSchema.safeParse({ productId: '123' }).success,
      false
    );
    assert.equal(
      wishlistProductIdParamSchema.safeParse({ productId: prodActiveId }).success,
      true
    );
  });

  it('creates/gets wishlist, adds products with server-calculated pricing, and prevents duplicates', async () => {
    const empty = await wishlistService.getWishlist(userA);
    assert.deepEqual(empty.items, []);
    assert.equal(empty.summary.totalItemCount, 0);

    const added1 = await wishlistService.addItemToWishlist(userA, prodActiveId);
    assert.equal(added1.alreadyExists, false);
    assert.equal(added1.wishlist.summary.totalItemCount, 1);
    assert.equal(added1.wishlist.items[0].available, true);
    assert.equal(added1.wishlist.items[0].product.variants[0].finalPrice, 3105);

    // Duplicate add is idempotent and does not duplicate
    const addedDup = await wishlistService.addItemToWishlist(userA, prodActiveId);
    assert.equal(addedDup.alreadyExists, true);
    assert.equal(addedDup.wishlist.summary.totalItemCount, 1);
  });

  it('removes a single product and clears the entire wishlist', async () => {
    await wishlistService.addItemToWishlist(userA, prodActiveId);
    await wishlistService.addItemToWishlist(userA, prodSecondId);

    const afterRemove = await wishlistService.removeWishlistItem(userA, prodActiveId);
    assert.equal(afterRemove.summary.totalItemCount, 1);
    assert.equal(afterRemove.items[0].productId, prodSecondId);

    const afterClear = await wishlistService.clearWishlist(userA);
    assert.equal(afterClear.summary.totalItemCount, 0);
    assert.deepEqual(afterClear.items, []);
  });

  it('rejects inactive or missing products on add and handles deleted/inactive items gracefully on read', async () => {
    await assert.rejects(
      () => wishlistService.addItemToWishlist(userA, prodDeletedId),
      (err) => err.statusCode === 404
    );
    await assert.rejects(
      () => wishlistService.addItemToWishlist(userA, prodInactiveId),
      (err) => err.statusCode === 400
    );

    const formatted = wishlistService.buildWishlistResponse({
      items: [
        { product: productsById.get(prodActiveId), addedAt: new Date() },
        { product: productsById.get(prodInactiveId), addedAt: new Date() },
        { product: null, addedAt: new Date() },
      ],
    });

    assert.equal(formatted.summary.totalItemCount, 3);
    assert.equal(formatted.summary.availableItemCount, 1);
    assert.equal(formatted.summary.unavailableItemCount, 2);
    assert.equal(formatted.items[1].available, false);
    assert.match(formatted.items[1].unavailableReason, /inactive/i);
    assert.equal(formatted.items[2].available, false);
    assert.match(formatted.items[2].unavailableReason, /no longer exists/i);
  });

  it('enforces strict user isolation between accounts', async () => {
    await wishlistService.addItemToWishlist(userA, prodActiveId);
    await wishlistService.addItemToWishlist(userB, prodSecondId);

    const listA = await wishlistService.getWishlist(userA);
    const listB = await wishlistService.getWishlist(userB);

    assert.equal(listA.items.length, 1);
    assert.equal(listA.items[0].productId, prodActiveId);
    assert.equal(listB.items.length, 1);
    assert.equal(listB.items[0].productId, prodSecondId);

    // Clearing User A does not affect User B
    await wishlistService.clearWishlist(userA);
    const listBAfter = await wishlistService.getWishlist(userB);
    assert.equal(listBAfter.items.length, 1);
  });

  it('rejects unauthorized requests without JWT HttpOnly cookie', async () => {
    const req = { cookies: {} };
    const res = createMockRes();
    let nextCalled = false;

    await authenticate(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.success, false);
  });
});
