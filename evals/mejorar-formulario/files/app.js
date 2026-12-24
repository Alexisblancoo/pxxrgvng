const NUMERO = '59100000000';
const orden = document.querySelector('#orden');
const aviso = document.querySelector('#aviso');

orden.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const datos = Object.fromEntries(new FormData(orden));
  if (!datos.nombre || !datos.prenda || !datos.zona) {
    aviso.textContent = 'Datos inválidos';
    return;
  }
  const texto = Object.entries(datos).map(([campo, valor]) => `${campo}: ${valor}`).join('\n');
  window.open(`https://wa.me/${NUMERO}?text=${encodeURIComponent(texto)}`, '_blank');
});
