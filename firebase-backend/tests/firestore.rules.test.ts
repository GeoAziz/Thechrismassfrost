import fs from 'node:fs';
import path from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const PROJECT_ID = 'novella-kenya-demo-placeholder';
const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: fs.readFileSync(RULES_PATH, 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'staffUsers', 'staff-1'), {
      uid: 'staff-1',
      email: 'staff.demo@novella.example',
      role: 'admin',
      active: true,
      provisionedAt: new Date(),
    });
    await setDoc(doc(db, 'products', 'P001'), {
      name: 'Wireless Earbuds Pro',
      category: 'Electronics',
      priceKes: 5999,
      stock: 34,
      sku: 'NOV-ELE-001',
      active: true,
      featured: true,
      updatedAt: new Date(),
    });
    await setDoc(doc(db, 'products', 'prod-hidden'), {
      name: 'Hidden Draft Item',
      category: 'Home & Living',
      priceKes: 2000,
      stock: 0,
      sku: 'NOV-HOM-999',
      active: false,
      featured: false,
      updatedAt: new Date(),
    });
    await setDoc(doc(db, 'campaigns', 'camp-christmas'), {
      title: 'Christmas Edit (Demo)',
      bannerText: 'Free Kenyan delivery from KES 5,000',
      active: true,
    });
    await setDoc(doc(db, 'deliveryZones', 'zone-nairobi-cbd'), {
      name: 'Nairobi CBD',
      feeKes: 200,
      estimatedDays: 'Same day',
      active: true,
    });
    await setDoc(doc(db, 'coupons', 'FESTIVE10'), {
      code: 'FESTIVE10',
      discountType: 'percent',
      discountValue: 10,
      minOrderKes: 2000,
      active: true,
    });
    await setDoc(doc(db, 'storeSettings', 'public'), {
      storeName: 'Novella Kenya',
      currency: 'KES',
      freeDeliveryThresholdKes: 5000,
      placeholderPaybill: '000000',
    });
    await setDoc(doc(db, 'orders', 'ord-delivered'), {
      customerId: 'cust-a',
      orderNumber: 'NV-10479',
      isGuest: false,
      customerName: 'Amina Demo',
      customerEmail: 'amina.demo@novella.example',
      customerPhone: '+254712345678',
      county: 'Nairobi',
      area: 'Westlands',
      landmark: 'Near Westgate Mall',
      totalKes: 6208,
      paymentMethod: 'mpesa_manual',
      paymentStatus: 'paid',
      status: 'delivered',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe('Novella Firestore Security Rules (Emulator Suite)', () => {
  it('allows public reads of active products, campaigns, deliveryZones, and public storeSettings', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(anonDb, 'products', 'P001')));
    await assertSucceeds(getDoc(doc(anonDb, 'campaigns', 'camp-christmas')));
    await assertSucceeds(getDoc(doc(anonDb, 'deliveryZones', 'zone-nairobi-cbd')));
    await assertSucceeds(getDoc(doc(anonDb, 'storeSettings', 'public')));

    // Inactive products remain hidden from public
    await assertFails(getDoc(doc(anonDb, 'products', 'prod-hidden')));
  });

  it('blocks customers and unauthenticated users from self-promoting to staffUsers or writing catalog/zones', async () => {
    const custDb = testEnv.authenticatedContext('cust-a').firestore();

    await assertFails(
      setDoc(doc(custDb, 'staffUsers', 'cust-a'), {
        uid: 'cust-a',
        email: 'cust-a@novella.example',
        role: 'admin',
        active: true,
        provisionedAt: serverTimestamp(),
      }),
    );

    await assertFails(
      setDoc(doc(custDb, 'products', 'prod-hack'), {
        name: 'Tampered Item',
        category: 'Electronics',
        priceKes: 1,
        stock: 99,
        sku: 'NV-HACK',
        active: true,
        featured: false,
        updatedAt: serverTimestamp(),
      }),
    );

    await assertFails(
      updateDoc(doc(custDb, 'coupons', 'FESTIVE10'), {
        discountValue: 100,
      }),
    );

    await assertFails(
      updateDoc(doc(custDb, 'deliveryZones', 'zone-nairobi-cbd'), {
        feeKes: 0,
      }),
    );
  });

  it('isolates customer profiles, addresses, and wishlists per owner', async () => {
    const custADb = testEnv.authenticatedContext('cust-a').firestore();
    const custBDb = testEnv.authenticatedContext('cust-b').firestore();

    await assertSucceeds(
      setDoc(doc(custADb, 'customers', 'cust-a'), {
        uid: 'cust-a',
        name: 'Amina Demo',
        email: 'amina.demo@novella.example',
        phone: '+254712345678',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    await assertSucceeds(
      setDoc(doc(custADb, 'customers', 'cust-a', 'addresses', 'addr-1'), {
        label: 'Home',
        recipientName: 'Amina Demo',
        phone: '+254712345678',
        county: 'Nairobi',
        area: 'Westlands',
        landmark: 'Near Westgate Mall',
        isDefault: true,
      }),
    );

    await assertSucceeds(
      setDoc(doc(custADb, 'customers', 'cust-a', 'wishlist', 'P001'), {
        productId: 'P001',
        addedAt: serverTimestamp(),
      }),
    );

    // Cross-customer PII read/write must fail
    await assertFails(getDoc(doc(custBDb, 'customers', 'cust-a')));
    await assertFails(getDoc(doc(custBDb, 'customers', 'cust-a', 'addresses', 'addr-1')));
    await assertFails(getDoc(doc(custBDb, 'customers', 'cust-a', 'wishlist', 'P001')));
  });

  it('prevents customers from marking orders paid on creation and allows staff manual verification', async () => {
    const custADb = testEnv.authenticatedContext('cust-a').firestore();
    const custBDb = testEnv.authenticatedContext('cust-b').firestore();
    const staffDb = testEnv.authenticatedContext('staff-1').firestore();

    // Attack: Customer tries to create an order pre-marked as paid
    await assertFails(
      setDoc(doc(custADb, 'orders', 'ord-cheat'), {
        customerId: 'cust-a',
        orderNumber: 'NV-99999',
        isGuest: false,
        customerName: 'Amina Demo',
        customerEmail: 'amina.demo@novella.example',
        customerPhone: '+254712345678',
        county: 'Nairobi',
        area: 'Westlands',
        landmark: 'Gate 14B',
        totalKes: 5999,
        paymentMethod: 'mpesa_manual',
        paymentStatus: 'paid',
        status: 'placed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    // Valid creation: M-Pesa pending verification
    await assertSucceeds(
      setDoc(doc(custADb, 'orders', 'ord-valid'), {
        customerId: 'cust-a',
        orderNumber: 'NV-20001',
        isGuest: false,
        customerName: 'Amina Demo',
        customerEmail: 'amina.demo@novella.example',
        customerPhone: '+254712345678',
        county: 'Nairobi',
        area: 'Westlands',
        landmark: 'Gate 14B',
        totalKes: 5999,
        paymentMethod: 'mpesa_manual',
        paymentStatus: 'pending_verification',
        mpesaSubmittedCode: 'UD99DEMO1A',
        status: 'placed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    // Other customer cannot read ord-valid
    await assertFails(getDoc(doc(custBDb, 'orders', 'ord-valid')));

    // Customer cannot mark own order paid
    await assertFails(
      updateDoc(doc(custADb, 'orders', 'ord-valid'), {
        paymentStatus: 'paid',
        updatedAt: serverTimestamp(),
      }),
    );

    // Staff manually verifies M-Pesa payment and confirms order
    await assertSucceeds(
      updateDoc(doc(staffDb, 'orders', 'ord-valid'), {
        paymentStatus: 'paid',
        status: 'confirmed',
        updatedAt: serverTimestamp(),
      }),
    );

    // Customer can cancel a placed order before confirmation/dispatch
    await assertSucceeds(
      setDoc(doc(custADb, 'orders', 'ord-cancel-me'), {
        customerId: 'cust-a',
        orderNumber: 'NV-20002',
        isGuest: false,
        customerName: 'Amina Demo',
        customerEmail: 'amina.demo@novella.example',
        customerPhone: '+254712345678',
        county: 'Nairobi',
        area: 'Westlands',
        landmark: 'Gate 14B',
        totalKes: 3499,
        paymentMethod: 'cod',
        paymentStatus: 'awaiting_delivery',
        status: 'placed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
    await assertSucceeds(
      updateDoc(doc(custADb, 'orders', 'ord-cancel-me'), {
        status: 'cancelled',
        cancellationReason: 'Changed delivery plan',
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it('enforces return ownership/delivered checks and support ticket scoping', async () => {
    const custADb = testEnv.authenticatedContext('cust-a').firestore();
    const custBDb = testEnv.authenticatedContext('cust-b').firestore();
    const staffDb = testEnv.authenticatedContext('staff-1').firestore();

    // Valid return on delivered order owned by cust-a
    await assertSucceeds(
      setDoc(doc(custADb, 'returns', 'ret-1'), {
        orderId: 'ord-delivered',
        customerId: 'cust-a',
        itemSummary: 'Scented Candle (Amber)',
        reason: 'Prefer Classic Beeswax variant',
        status: 'requested',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    // Customer B cannot read or submit return for Customer A's order
    await assertFails(getDoc(doc(custBDb, 'returns', 'ret-1')));
    await assertFails(
      setDoc(doc(custBDb, 'returns', 'ret-spoof'), {
        orderId: 'ord-delivered',
        customerId: 'cust-b',
        itemSummary: 'Scented Candle (Amber)',
        reason: 'Spoof attempt',
        status: 'requested',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    // Customer cannot self-approve return; Staff can
    await assertFails(
      updateDoc(doc(custADb, 'returns', 'ret-1'), {
        status: 'refunded',
        updatedAt: serverTimestamp(),
      }),
    );
    await assertSucceeds(
      updateDoc(doc(staffDb, 'returns', 'ret-1'), {
        status: 'approved',
        staffNote: 'Return pickup scheduled',
        updatedAt: serverTimestamp(),
      }),
    );

    // Support tickets
    await assertSucceeds(
      setDoc(doc(custADb, 'supportTickets', 'tkt-1'), {
        customerId: 'cust-a',
        topic: 'Order & Delivery',
        subject: 'Check Nairobi rider ETA',
        message: 'Placeholder message for order NV-10479',
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
    await assertFails(getDoc(doc(custBDb, 'supportTickets', 'tkt-1')));
    await assertSucceeds(
      updateDoc(doc(staffDb, 'supportTickets', 'tkt-1'), {
        status: 'resolved',
        staffReply: 'Delivered and signed.',
        updatedAt: serverTimestamp(),
      }),
    );
  });
});
