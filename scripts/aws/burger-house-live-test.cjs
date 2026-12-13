const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

async function api(method, path, data, token) {
  const headers = {};
  if (data) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch('http://frontend/api' + path, {
    method, headers,
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(15000)
  });
  return { code: response.status, data: await response.json() };
}
async function call(method, path, input, token) {
  const result = await api(method, path, input, token);
  assert.ok(result.code >= 200 && result.code < 300, method + ' ' + path + ' HTTP ' + result.code);
  return result.data;
}
async function main() {
  assert.equal((await call('GET', '/healthz')).status, 'ok');
  const mode = process.argv[2];
  if (mode === 'seed') {
    const email = 'cloud-demo-' + randomUUID() + '@example.invalid';
    const password = 'Test9!' + randomUUID();
    await call('POST', '/auth/register', { name: 'Synthetic Demo Customer', email, password });
    const { token } = await call('POST', '/auth/login', { email, password });
    const staff = await call('POST', '/auth/login', {
      email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD
    });
    const result = await call('POST', '/order/new', {
      items: [{name: 'Synthetic Burger', quantity: 2, price: 25}],
      total: 50, notes: 'CSE363 synthetic cloud test'
    }, token);
    const id = result.order._id;
    assert.ok(id);
    assert.ok((await call('GET','/admin/dashboard', null, staff.token)).orders.some(o => o._id === id));
    assert.equal((await call('GET','/order/mine', null, token)).find(o => o._id === id).total,50);
    const updated = await call('PUT','/admin/orders/'+id,{status:'ready'},staff.token);
    assert.equal(updated.order.status,'ready');
    assert.equal((await call('GET','/order/mine',null,token)).find(o=>o._id===id).status,'ready');
    assert.ok([401,403].includes((await api('GET','/admin/dashboard',null,token)).code));
    console.error('PASS cloud order created, retrieved, updated and visible to customer; customer denied admin route. Synthetic order ' + id);
    console.log(JSON.stringify({email,password,id,status:'ready'}));
  } else {
    assert.ok(prior);
    const { token } = await call('POST', '/auth/login', {email:prior.email, password:prior.password});
    assert.equal((await call('GET','/order/mine',null,token)).find(o=>o._id===prior.id).status,prior.status);
    if (mode === 'verify') {
      console.error('PASS existing order and status retrieved: ' + prior.id + ' ' + prior.status);
    } else if (mode === 'update') {
      const staff = await call('POST','/auth/login',{email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD});
      const nextStatus = prior.status === 'ready' ? 'completed' : 'ready';
      await call('PUT','/admin/orders/'+prior.id,{status:nextStatus},staff.token);
      assert.equal((await call('GET','/order/mine',null,token)).find(o=>o._id===prior.id).status,nextStatus);
      console.error('PASS synthetic order status changed before second S3 export.');
      console.log(JSON.stringify({...prior,status:nextStatus}));
    } else { throw new Error('Unknown verification mode'); }
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
