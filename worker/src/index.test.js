import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {
  buildTelegramMessage,
  formatNumber,
  formatPrice,
  generateOrderNumber,
  isValidBelarusianPhone,
  isValidContact,
  isValidReceiptTime,
  truncateTelegramText,
  validateOrderPayload,
} from './index.js';

const ORIGIN = 'http://localhost:5173';
const TOKEN = '123456:test-token-secret';
const CHAT_ID = '-1009876543210';
const ENV = {
  ALLOWED_ORIGINS: ORIGIN,
  TELEGRAM_BOT_TOKEN: TOKEN,
  TELEGRAM_CHAT_ID: CHAT_ID,
};
const ORDER_NUMBER_PATTERN = /^HB-\d{8}-\d{4}-[A-Z0-9]{2}$/;

function validPayload(overrides = {}) {
  return {
    customer: { name: 'Анна', contact: '+375 29 000-00-00' },
    receiptDate: '2099-01-05',
    receiptTime: '19:30',
    fulfillment: 'pickup',
    comment: 'Надпись «С днём рождения»',
    items: [
      {
        productId: 'classic-honey',
        name: 'Классический медовик',
        pricing: 'perKg',
        quantity: 1.5,
        unitPrice: 45,
        options: [
          {
            groupId: 'filling',
            groupLabel: 'Начинка',
            optionId: 'homemade-caramel',
            optionLabel: 'Домашняя карамель',
          },
        ],
      },
      {
        productId: 'mousse-cakes',
        name: 'Муссовые пирожные',
        pricing: 'perPiece',
        quantity: 6,
        unitPrice: 6,
        options: [],
      },
    ],
    total: 103.5,
    website: '',
    ...overrides,
  };
}

function makeRequest(
  payload,
  { method = 'POST', origin = ORIGIN, contentType = 'application/json', body, headers = {} } = {},
) {
  const requestHeaders = { ...headers };

  if (origin !== null) {
    requestHeaders.Origin = origin;
  }

  if (contentType !== null) {
    requestHeaders['Content-Type'] = contentType;
  }

  const hasBody = method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS';

  return new Request('https://order.example.workers.dev/', {
    method,
    headers: requestHeaders,
    body: hasBody ? (body ?? JSON.stringify(payload)) : undefined,
  });
}

function telegramOk() {
  return new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function withMockFetch(handler, run) {
  const originalFetch = globalThis.fetch;
  const calls = [];

  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return handler(url, init);
  };

  try {
    await run(calls);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test('OPTIONS from allowed origin returns 204 with CORS headers', async () => {
  const response = await worker.fetch(makeRequest(null, { method: 'OPTIONS' }), ENV);

  assert.equal(response.status, 204);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.match(response.headers.get('Access-Control-Allow-Methods') || '', /POST/);
});

test('OPTIONS from disallowed origin returns 403 without CORS headers', async () => {
  const response = await worker.fetch(
    makeRequest(null, { method: 'OPTIONS', origin: 'https://evil.example' }),
    ENV,
  );

  assert.equal(response.status, 403);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
});

test('POST from disallowed origin returns 403 and sends nothing', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(
      makeRequest(validPayload(), { origin: 'https://evil.example' }),
      ENV,
    );
    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.ok, false);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    assert.equal(calls.length, 0);
  });
});

test('POST without Origin returns 403', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(makeRequest(validPayload(), { origin: null }), ENV);

    assert.equal(response.status, 403);
    assert.equal(calls.length, 0);
  });
});

test('non-POST method returns 405', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(makeRequest(null, { method: 'GET' }), ENV);

    assert.equal(response.status, 405);
    assert.match(response.headers.get('Allow') || '', /POST/);
    assert.equal(calls.length, 0);
  });
});

test('non-JSON content type returns 415', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(
      makeRequest(validPayload(), { contentType: 'text/plain' }),
      ENV,
    );

    assert.equal(response.status, 415);
    assert.equal(calls.length, 0);
  });
});

test('json content type with charset is accepted', async () => {
  await withMockFetch(telegramOk, async () => {
    const response = await worker.fetch(
      makeRequest(validPayload(), { contentType: 'application/json; charset=utf-8' }),
      ENV,
    );

    assert.equal(response.status, 200);
  });
});

test('body larger than 16 KB returns 413', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(
      makeRequest(null, { body: JSON.stringify({ comment: 'x'.repeat(17 * 1024) }) }),
      ENV,
    );

    assert.equal(response.status, 413);
    assert.equal(calls.length, 0);
  });
});

test('invalid JSON and non-object payloads return 400', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const broken = await worker.fetch(makeRequest(null, { body: '{not json' }), ENV);
    assert.equal(broken.status, 400);

    const arrayPayload = await worker.fetch(makeRequest(null, { body: '[]' }), ENV);
    assert.equal(arrayPayload.status, 400);

    const stringPayload = await worker.fetch(makeRequest(null, { body: '"text"' }), ENV);
    assert.equal(stringPayload.status, 400);

    assert.equal(calls.length, 0);
  });
});

test('invalid payload returns generic 400 without echoing entered values', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const payload = validPayload({
      customer: { name: 'СекретноеИмя', contact: '' },
      comment: 'СекретныйКомментарий',
    });
    const response = await worker.fetch(makeRequest(payload), ENV);
    const text = await response.text();

    assert.equal(response.status, 400);
    assert.equal(JSON.parse(text).ok, false);
    assert.equal(text.includes('СекретноеИмя'), false);
    assert.equal(text.includes('СекретныйКомментарий'), false);
    assert.equal(calls.length, 0);
  });
});

test('foreign phone contact returns 400 invalid_request and sends nothing to Telegram', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(
      makeRequest(validPayload({ customer: { name: 'Анна', contact: '+7 999 123-45-67' } })),
      ENV,
    );
    const text = await response.text();

    assert.equal(response.status, 400);
    assert.deepEqual(JSON.parse(text), { ok: false, error: 'invalid_request' });
    assert.equal(text.includes('+7'), false);
    assert.equal(calls.length, 0);
  });
});

test('missing, malformed or past receipt time returns 400 and sends nothing', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const responses = [];

    responses.push(await worker.fetch(makeRequest(validPayload({ receiptTime: '' })), ENV));
    responses.push(await worker.fetch(makeRequest(validPayload({ receiptTime: '9:00' })), ENV));
    responses.push(
      await worker.fetch(
        makeRequest(validPayload({ receiptDate: '2020-01-01', receiptTime: '10:00' })),
        ENV,
      ),
    );
    responses.push(
      await worker.fetch(
        makeRequest(validPayload({ receiptDate: '2099-01-05', receiptTime: '25:00' })),
        ENV,
      ),
    );

    for (const response of responses) {
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), { ok: false, error: 'invalid_request' });
    }
    assert.equal(calls.length, 0);
  });
});

test('Telegram or Instagram contact is accepted', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    for (const contact of ['@anna', 'anna.instagram']) {
      const response = await worker.fetch(
        makeRequest(validPayload({ customer: { name: 'Анна', contact } })),
        ENV,
      );
      assert.equal(response.status, 200);
    }
    assert.equal(calls.length, 2);
  });
});

test('missing required fields return 400', async () => {
  const now = new Date('2027-01-05T10:00:00Z');

  assert.equal(validateOrderPayload(validPayload({ customer: undefined }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ receiptDate: undefined }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ receiptTime: undefined }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ fulfillment: 'post' }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ comment: 123 }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ total: '103.5' }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ website: 1 }), { now }), null);
  assert.equal(
    validateOrderPayload(
      validPayload({
        items: [{ ...validPayload().items[0], options: undefined }],
      }),
      { now },
    ),
    null,
  );
});

test('field length limits are enforced', async () => {
  const now = new Date('2027-01-05T10:00:00Z');

  assert.equal(validateOrderPayload(validPayload({ customer: { name: 'а'.repeat(101), contact: 'x' } }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ customer: { name: 'Анна', contact: 'x'.repeat(101) } }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ comment: 'к'.repeat(1001) }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ comment: 'к'.repeat(1000) }), { now }) !== null, true);
  assert.equal(validateOrderPayload(validPayload({ customer: { name: 'а'.repeat(100), contact: 'x'.repeat(100) } }), { now }) !== null, true);
});

test('receipt date must be valid and not earlier than today in Minsk', () => {
  const now = new Date('2027-01-05T10:00:00Z');

  assert.ok(validateOrderPayload(validPayload({ receiptDate: '2027-01-05' }), { now }));
  assert.equal(validateOrderPayload(validPayload({ receiptDate: '2027-01-04' }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ receiptDate: '2027-02-30' }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ receiptDate: '2027-1-5' }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ receiptDate: '05.01.2027' }), { now }), null);

  // 22:30 UTC is already 01:30 next day in Minsk (UTC+3).
  const late = new Date('2027-01-04T22:30:00Z');
  assert.ok(validateOrderPayload(validPayload({ receiptDate: '2027-01-05' }), { now: late }));
  assert.equal(validateOrderPayload(validPayload({ receiptDate: '2027-01-04' }), { now: late }), null);
});

test('receipt time is required, formatted HH:MM and not earlier than now in Minsk', () => {
  const now = new Date('2027-01-05T10:00:00Z'); // 13:00 in Minsk

  assert.equal(isValidReceiptTime('00:00'), true);
  assert.equal(isValidReceiptTime('23:59'), true);
  assert.equal(isValidReceiptTime('24:00'), false);
  assert.equal(isValidReceiptTime('9:00'), false);
  assert.equal(isValidReceiptTime('12:60'), false);
  assert.equal(isValidReceiptTime('19:30:00'), false);
  assert.equal(isValidReceiptTime(''), false);
  assert.equal(isValidReceiptTime(undefined), false);

  assert.ok(
    validateOrderPayload(validPayload({ receiptDate: '2027-01-05', receiptTime: '13:00' }), { now }),
  );
  assert.ok(
    validateOrderPayload(validPayload({ receiptDate: '2027-01-05', receiptTime: '13:15' }), { now }),
  );
  assert.equal(
    validateOrderPayload(validPayload({ receiptDate: '2027-01-05', receiptTime: '12:45' }), { now }),
    null,
  );
  assert.equal(validateOrderPayload(validPayload({ receiptTime: undefined }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ receiptTime: '' }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ receiptTime: '19:30:00' }), { now }), null);

  // 22:30 UTC is 01:30 next day in Minsk (UTC+3).
  const late = new Date('2027-01-04T22:30:00Z');
  assert.ok(
    validateOrderPayload(validPayload({ receiptDate: '2027-01-05', receiptTime: '01:30' }), { now: late }),
  );
  assert.equal(
    validateOrderPayload(validPayload({ receiptDate: '2027-01-05', receiptTime: '01:15' }), { now: late }),
    null,
  );
});

test('phone-like contact accepts only Belarusian numbers, Telegram and Instagram pass', () => {
  const now = new Date('2027-01-05T10:00:00Z');
  const check = (contact) =>
    validateOrderPayload(validPayload({ customer: { name: 'Анна', contact } }), { now });

  assert.equal(isValidContact('+375 (29) 123-45-67'), true);
  assert.equal(isValidContact('+7 999 123-45-67'), false);
  assert.equal(isValidBelarusianPhone('80 29 123-45-67'), true);
  assert.equal(isValidBelarusianPhone('+7 999 123-45-67'), false);

  for (const contact of [
    '+375 (29) 123-45-67',
    '+375 29 123-45-67',
    '375291234567',
    '375 29 123-45-67',
    '80 29 123-45-67',
    '80291234567',
    '+375 17 123-45-67',
    '+375 25 123-45-67',
    '+375 33 123-45-67',
    '+375 44 123-45-67',
  ]) {
    assert.ok(check(contact), `expected valid: ${contact}`);
  }

  for (const contact of [
    '+7 999 123-45-67',
    '+380 50 123-45-67',
    '+375 99 123-45-67',
    '+375 29 123-45-6',
    '+375 29 123-45-678',
    '12345',
  ]) {
    assert.equal(check(contact), null, `expected invalid: ${contact}`);
  }

  assert.ok(check('@anna'));
  assert.ok(check('anna.instagram'));
  assert.ok(check('t.me/anna'));
});

test('item count is limited to 1..50', () => {
  const now = new Date('2027-01-05T10:00:00Z');
  const item = validPayload().items[0];

  assert.equal(validateOrderPayload(validPayload({ items: [] }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ items: Array.from({ length: 51 }, () => item) }), { now }), null);
  assert.ok(validateOrderPayload(validPayload({ items: Array.from({ length: 50 }, () => item) }), { now }));
});

test('quantities, prices and totals must be finite numbers', () => {
  const now = new Date('2027-01-05T10:00:00Z');
  const base = validPayload().items[0];

  const badItems = [
    { ...base, quantity: 0 },
    { ...base, quantity: -1 },
    { ...base, quantity: '2' },
    { ...base, quantity: null },
    { ...base, unitPrice: -1 },
    { ...base, unitPrice: '6' },
    { ...base, unitPrice: null },
    { ...base, pricing: 'perLiter' },
  ];

  for (const badItem of badItems) {
    assert.equal(validateOrderPayload(validPayload({ items: [badItem] }), { now }), null);
  }

  assert.equal(validateOrderPayload(validPayload({ total: null }), { now }), null);
  assert.equal(validateOrderPayload(validPayload({ total: '10' }), { now }), null);
});

test('delivery order needs no address and drops any address sent by the client', () => {
  const now = new Date('2027-01-05T10:00:00Z');

  const delivery = validateOrderPayload(validPayload({ fulfillment: 'delivery' }), { now });
  assert.ok(delivery);
  assert.equal(delivery.fulfillment, 'delivery');
  assert.equal('address' in delivery, false);

  const withAddress = validateOrderPayload(
    validPayload({ fulfillment: 'delivery', address: 'Гродно, ул. Ленина, 1' }),
    { now },
  );
  assert.ok(withAddress);
  assert.equal(withAddress.fulfillment, 'delivery');
  assert.equal('address' in withAddress, false);

  const pickup = validateOrderPayload(
    validPayload({ fulfillment: 'pickup', address: 'Секретный адрес' }),
    { now },
  );
  assert.equal(pickup.fulfillment, 'pickup');
  assert.equal('address' in pickup, false);

  // An extra address never fails validation, even with an unexpected type or length.
  assert.ok(validateOrderPayload(validPayload({ fulfillment: 'delivery', address: '' }), { now }));
  assert.ok(
    validateOrderPayload(validPayload({ fulfillment: 'delivery', address: 'а'.repeat(5000) }), { now }),
  );
  assert.ok(validateOrderPayload(validPayload({ fulfillment: 'delivery', address: { city: 'Гродно' } }), { now }));
});

test('order number uses Minsk time and a random suffix', () => {
  const winter = new Date('2027-01-05T11:25:00Z');
  assert.equal(generateOrderNumber(winter, new Uint8Array([0, 1])), 'HB-20270105-1425-AB');

  const late = new Date('2027-01-05T22:30:00Z');
  assert.equal(
    generateOrderNumber(late, new Uint8Array([5, 7])),
    'HB-20270106-0130-FH',
  );

  assert.match(generateOrderNumber(new Date()), ORDER_NUMBER_PATTERN);
});

test('honeypot returns success with an order number and sends nothing to Telegram', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(
      makeRequest(validPayload({ website: 'http://spam.example' })),
      ENV,
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.match(body.orderId, ORDER_NUMBER_PATTERN);
    assert.equal(Number.isNaN(Date.parse(body.createdAt)), false);
    assert.equal(calls.length, 0);
  });

  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(makeRequest({ website: 'spam' }), ENV);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.match(body.orderId, ORDER_NUMBER_PATTERN);
    assert.equal(calls.length, 0);
  });
});

test('missing secrets return 500 not_configured without exposing secrets', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(makeRequest(validPayload()), {
      ALLOWED_ORIGINS: ORIGIN,
    });
    const text = await response.text();

    assert.equal(response.status, 500);
    assert.deepEqual(JSON.parse(text), { ok: false, error: 'not_configured' });
    assert.equal(calls.length, 0);

    const partial = await worker.fetch(makeRequest(validPayload()), {
      ALLOWED_ORIGINS: ORIGIN,
      TELEGRAM_BOT_TOKEN: TOKEN,
    });
    assert.equal(partial.status, 500);
    assert.equal(calls.length, 0);
  });
});

test('successful order sends Telegram message and returns order number', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const payload = validPayload({ chat_id: '999999', chatId: '999999', website: '' });
    const response = await worker.fetch(makeRequest(payload), ENV);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.match(body.orderId, ORDER_NUMBER_PATTERN);
    assert.equal(Number.isNaN(Date.parse(body.createdAt)), false);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), ORIGIN);
    assert.equal(JSON.stringify(body).includes('Анна'), false);
    assert.equal(JSON.stringify(body).includes('+375'), false);
    assert.equal(JSON.stringify(body).includes(TOKEN), false);
    assert.equal(JSON.stringify(body).includes(CHAT_ID), false);

    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, `https://api.telegram.org/bot${TOKEN}/sendMessage`);
    assert.equal(calls[0].init.method, 'POST');

    const telegramBody = JSON.parse(calls[0].init.body);
    assert.equal(telegramBody.chat_id, CHAT_ID);
    assert.equal(telegramBody.disable_web_page_preview, true);
    assert.equal('parse_mode' in telegramBody, false);
    assert.equal(telegramBody.text.includes(body.orderId), true);
    assert.equal(telegramBody.text.includes('Анна'), true);
    assert.equal(telegramBody.text.includes('+375 29 000-00-00'), true);
    assert.equal(telegramBody.text.includes('05.01.2099'), true);
    assert.equal(
      telegramBody.text.includes('Дата получения: 05.01.2099\nВремя получения: 19:30'),
      true,
    );
    assert.equal(telegramBody.text.includes('самовывоз'), true);
    assert.equal(telegramBody.text.includes('Надпись «С днём рождения»'), true);
    assert.equal(telegramBody.text.includes('Классический медовик'), true);
    assert.equal(telegramBody.text.includes('Начинка: Домашняя карамель'), true);
    assert.equal(telegramBody.text.includes('1,5 кг × 45 Br/кг = 67,5 Br'), true);
    assert.equal(telegramBody.text.includes('6 шт. × 6 Br/шт. = 36 Br'), true);
    assert.equal(telegramBody.text.includes('Итого: 103,5 Br'), true);
    assert.equal(telegramBody.text.includes('Адрес:'), false);
  });
});

test('delivery order without an address succeeds and the message has no address line', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(
      makeRequest(
        validPayload({
          fulfillment: 'delivery',
          comment: '',
        }),
      ),
      ENV,
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.match(body.orderId, ORDER_NUMBER_PATTERN);
    assert.equal(calls.length, 1);

    const telegramBody = JSON.parse(calls[0].init.body);
    assert.equal(telegramBody.text.includes('Получение: доставка'), true);
    assert.equal(telegramBody.text.includes('Адрес'), false);
    assert.equal(telegramBody.text.includes('Комментарий:'), false);
    assert.equal(telegramBody.text.includes('самовывоз'), false);
  });
});

test('address sent in the payload is ignored and absent from the Telegram message', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const response = await worker.fetch(
      makeRequest(
        validPayload({
          fulfillment: 'delivery',
          address: 'Гродно, ул. Ленина, 1, кв. 2',
        }),
      ),
      ENV,
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(calls.length, 1);

    const telegramBody = JSON.parse(calls[0].init.body);
    assert.equal(telegramBody.text.includes('Получение: доставка'), true);
    assert.equal(telegramBody.text.includes('Адрес'), false);
    assert.equal(telegramBody.text.includes('Ленина'), false);
    assert.equal(JSON.stringify(body).includes('Ленина'), false);
  });
});

test('server recomputes the total and rounds line totals to 2 decimals', async () => {
  await withMockFetch(telegramOk, async (calls) => {
    const payload = validPayload({
      total: 999999,
      items: [
        {
          productId: 'a',
          name: 'Позиция А',
          pricing: 'perKg',
          quantity: 1.5,
          unitPrice: 45,
          options: [],
        },
        {
          productId: 'b',
          name: 'Позиция Б',
          pricing: 'perPiece',
          quantity: 0.33,
          unitPrice: 3.33,
          options: [],
        },
      ],
    });
    const response = await worker.fetch(makeRequest(payload), ENV);

    assert.equal(response.status, 200);
    const telegramBody = JSON.parse(calls[0].init.body);
    assert.equal(telegramBody.text.includes('0,33 шт. × 3,33 Br/шт. = 1,1 Br'), true);
    assert.equal(telegramBody.text.includes('Итого: 68,6 Br'), true);
    assert.equal(telegramBody.text.includes('999999'), false);
  });
});

test('Telegram failures return 502 telegram_failed without leaking secrets', async () => {
  await withMockFetch(
    async () =>
      new Response(JSON.stringify({ ok: false, description: 'Bad Request' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }),
    async () => {
      const response = await worker.fetch(makeRequest(validPayload()), ENV);
      const text = await response.text();

      assert.equal(response.status, 502);
      assert.deepEqual(JSON.parse(text), { ok: false, error: 'telegram_failed' });
      assert.equal(text.includes(TOKEN), false);
      assert.equal(text.includes(CHAT_ID), false);
    },
  );

  await withMockFetch(
    async () =>
      new Response(JSON.stringify({ ok: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    async () => {
      const response = await worker.fetch(makeRequest(validPayload()), ENV);
      assert.equal(response.status, 502);
    },
  );

  await withMockFetch(
    async () => {
      throw new Error('network failure');
    },
    async () => {
      const response = await worker.fetch(makeRequest(validPayload()), ENV);
      const text = await response.text();

      assert.equal(response.status, 502);
      assert.deepEqual(JSON.parse(text), { ok: false, error: 'telegram_failed' });
      assert.equal(text.includes(TOKEN), false);
    },
  );
});

test('message builder includes all order details as plain text', () => {
  const message = buildTelegramMessage({
    orderId: 'HB-20270105-1425-AB',
    createdAt: '2027-01-05T11:25:00.000Z',
    customer: { name: 'Анна', contact: '@anna' },
    receiptDate: '2027-01-10',
    receiptTime: '19:30',
    fulfillment: 'pickup',
    comment: 'К 15:00',
    items: [
      {
        name: 'Классический медовик',
        pricing: 'perKg',
        quantity: 2,
        unitPrice: 45,
        options: [{ groupLabel: 'Начинка', optionLabel: 'Домашняя карамель' }],
      },
    ],
    total: 90,
  });

  assert.equal(message.startsWith("Новый заказ — Helen's Bakery"), true);
  assert.equal(message.includes('Номер: HB-20270105-1425-AB'), true);
  assert.equal(message.includes('Время: 05.01.2027 14:25'), true);
  assert.equal(message.includes('Клиент: Анна'), true);
  assert.equal(message.includes('Контакт: @anna'), true);
  assert.equal(message.includes('Получение: самовывоз'), true);
  assert.equal(message.includes('Дата получения: 10.01.2027'), true);
  assert.equal(message.includes('Дата получения: 10.01.2027\nВремя получения: 19:30'), true);
  assert.equal(message.includes('Комментарий: К 15:00'), true);
  assert.equal(message.includes('Начинка: Домашняя карамель'), true);
  assert.equal(message.includes('2 кг × 45 Br/кг = 90 Br'), true);
  assert.equal(message.includes('Итого: 90 Br'), true);
  assert.equal(message.includes('Адрес:'), false);
});

test('long messages are truncated to the Telegram limit', () => {
  const short = 'короткий текст';
  assert.equal(truncateTelegramText(short), short);

  const longText = 'а'.repeat(5000);
  const truncated = truncateTelegramText(longText);
  assert.equal(truncated.length <= 4096, true);
  assert.equal(truncated.endsWith('лимита Telegram.'), true);
  assert.equal(truncated.startsWith('а'.repeat(100)), true);

  const emojiText = '😀'.repeat(3000);
  const emojiTruncated = truncateTelegramText(emojiText);
  assert.equal(emojiTruncated.length <= 4096, true);

  const tinyLimit = truncateTelegramText('😀'.repeat(20), 5);
  assert.equal(tinyLimit.length, 4);
  const lastCode = tinyLimit.charCodeAt(tinyLimit.length - 1);
  assert.equal(lastCode >= 0xd800 && lastCode <= 0xdbff, false);

  const built = buildTelegramMessage({
    orderId: 'HB-20270105-1425-AB',
    createdAt: '2027-01-05T11:25:00.000Z',
    customer: { name: 'Анна', contact: '@anna' },
    receiptDate: '2027-01-10',
    receiptTime: '19:30',
    fulfillment: 'pickup',
    comment: 'я'.repeat(1000),
    items: Array.from({ length: 50 }, (_, index) => ({
      name: `Позиция ${index} ${'ь'.repeat(150)}`,
      pricing: 'perKg',
      quantity: 1,
      unitPrice: 10,
      options: [{ groupLabel: 'Начинка', optionLabel: 'Домашняя карамель' }],
    })),
    total: 500,
  });
  assert.equal(built.length <= 4096, true);
  assert.equal(built.endsWith('лимита Telegram.'), true);
});

test('number and price formatting uses comma decimals and spaces', () => {
  assert.equal(formatNumber(45), '45');
  assert.equal(formatNumber(1.5), '1,5');
  assert.equal(formatNumber(1234.5), '1 234,5');
  assert.equal(formatPrice(103.5), '103,5 Br');
});

test('worker never logs requests, PII or secrets and errors stay generic', async () => {
  const captured = [];
  const methods = ['log', 'info', 'warn', 'error', 'debug'];
  const originals = {};

  for (const method of methods) {
    originals[method] = console[method];
    console[method] = (...args) => {
      captured.push([method, ...args]);
    };
  }

  try {
    await withMockFetch(telegramOk, async () => {
      const success = await worker.fetch(
        makeRequest(validPayload({ customer: { name: 'ТайноеИмя', contact: '@secret' } })),
        ENV,
      );
      assert.equal(success.status, 200);

      const invalid = await worker.fetch(
        makeRequest(
          validPayload({
            customer: { name: 'ТайноеИмя', contact: '' },
            comment: 'ТайныйКомментарий',
          }),
        ),
        ENV,
      );
      const invalidText = await invalid.text();
      assert.equal(invalid.status, 400);
      assert.equal(invalidText.includes('ТайноеИмя'), false);
      assert.equal(invalidText.includes('ТайныйКомментарий'), false);
      assert.equal(invalidText.includes(TOKEN), false);
      assert.equal(invalidText.includes(CHAT_ID), false);
    });

    await withMockFetch(
      async () => {
        throw new Error(`network ${TOKEN}`);
      },
      async () => {
        const failed = await worker.fetch(makeRequest(validPayload()), ENV);
        const failedText = await failed.text();
        assert.equal(failed.status, 502);
        assert.equal(failedText.includes(TOKEN), false);
        assert.equal(failedText.includes(CHAT_ID), false);
      },
    );
  } finally {
    for (const method of methods) {
      console[method] = originals[method];
    }
  }

  assert.deepEqual(captured, []);
});
