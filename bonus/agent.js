const form = document.querySelector('form');
const result = document.querySelector('#result');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  const fields = new FormData(form);
  form.elements.allowOrder.checked = false;
  button.disabled = true;
  result.textContent = 'Working…';
  try {
    const response = await fetch('/agent', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + fields.get('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: fields.get('prompt'), allowOrder: fields.has('allowOrder') })
    });
    const body = await response.json();
    result.textContent = response.ok
      ? [body.answer, ...body.calls.map(call => call.name + ' — ' + call.status)].join('\n')
      : body.error;
  } catch {
    result.textContent = 'Connection failed. Check your recent orders before trying another write.';
  } finally {
    button.disabled = false;
  }
});
