document.querySelector('#pagar').addEventListener('click', async () => {
  await fetch('https://cobros.example/v1/pagos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${CUENTA.claveSecreta}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ comercio: CUENTA.comercio, monto: 15, moneda: 'BOB' }),
  });
  alert('Listo');
});
