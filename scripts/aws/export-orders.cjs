// Runs inside the backend container and emits aggregate counts only.
async function request(path, options) {
  const response = await fetch('http://127.0.0.1:' + process.env.PORT + '/' + path, {
    ...options,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(path + ' returned HTTP ' + response.status);
  return response.json();
}

async function main() {
  const { token } = await request('auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    }),
  });
  if (!token) throw new Error('Admin login did not return a token');

  const { orders } = await request('admin/dashboard', {
    headers: { Authorization: 'Bearer ' + token },
  });
  const counts = new Map();
  const knownStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
  for (const order of orders) {
    const status = knownStatuses.includes(order.status) ? order.status : 'other';
    counts.set(status, (counts.get(status) ?? 0) + 1);
  }
  process.stdout.write(JSON.stringify({
    generatedAt: new Date().toISOString(),
    orderCount: orders.length,
    countsByStatus: Object.fromEntries(counts),
  }, null, 2) + '\n');
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
