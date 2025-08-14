import { check, sleep, fail } from 'k6';
import http from 'k6/http';
import { randomIntBetween, randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

const BASE = 'http://localhost:1337/api';

export const options = {
  stages: [
    { duration: '30s',  target: 1000  },
    { duration: '1m',   target: 5000  },
    { duration: '1m',   target: 10000 },
    { duration: '30s',  target: 0     },
  ],
  thresholds: {
    http_req_failed:   ['rate<0.01'],
    http_req_duration: ['p(95)<500', 'avg<200'],
  },
  // Увеличиваем таймаут на всю сессию
  httpDebug: 'full',           // (по желанию, для подробностей)
  httpTimeout: '60s',          // ждем до 60 секунд
};

export function setup() {
  const res = http.post(
    `${BASE}/auth/local`,
    JSON.stringify({
      identifier: 'ellen.degeneres@example.com',
      password: '111111',
    }),
    { headers: { 'Content-Type': 'application/json' }, timeout: '60s' }
  );
  check(res, { 'auth ok': (r) => r.status === 200 });
  if (res.status !== 200) {
    fail(`Auth failed: ${res.status}`);
  }
  return { jwt: res.json('jwt') };
}

function authHeaders(jwt) {
  return {
    headers: {
      Authorization: `Bearer ${jwt}`,
      'Content-Type': 'application/json',
    },
    timeout: '60s',
  };
}

// Функция с ретраем
function postWithRetry(url, payload, params, retries = 3) {
  let res;
  for (let i = 0; i < retries; i++) {
    res = http.post(url, payload, params);
    if (res.status < 500) {
      return res;
    }
    // краткая пауза перед повтором
    sleep(0.5);
  }
  // возвращаем последний ответ (таймаут или 5xx)
  return res;
}

export default function (data) {
  const jwt = data.jwt;

  // 1) Создаем площадку
  const venuePayload = JSON.stringify({
    data: {
      name: `Venue ${randomString(8)}`,
      address: `Address ${randomIntBetween(1, 1000)}`,
      capacity: randomIntBetween(50, 500),
      price: randomIntBetween(1000, 5000),
    },
  });
  let res = postWithRetry(`${BASE}/venues`, venuePayload, authHeaders(jwt));
  check(res, {
    'venue created': (r) => r.status === 201 && !!r.json('data.documentId'),
  });
  const venueDocId = res.json('data.documentId');
  if (!venueDocId) {
    return;
  }

  // 2) Создаем событие
  const eventPayload = JSON.stringify({
    data: {
      name: `Event ${randomString(8)}`,
      start_time: new Date(Date.now() + 86400000).toISOString(),
      venue: venueDocId,
      price: randomIntBetween(500, 2000),
    },
  });
  res = postWithRetry(`${BASE}/events`, eventPayload, authHeaders(jwt));
  check(res, {
    'event created': (r) => r.status === 201 && !!r.json('data.documentId'),
  });
  const eventDocId = res.json('data.documentId');
  if (!eventDocId) {
    return;
  }

  // 3) Покупаем билет
  const ticketPayload = JSON.stringify({ data: { event: eventDocId } });
  res = postWithRetry(`${BASE}/tickets`, ticketPayload, authHeaders(jwt));
  check(res, {
    'ticket bought': (r) => r.status === 201 && !!r.json('data.id'),
  });

  sleep(randomIntBetween(1, 3));
}
