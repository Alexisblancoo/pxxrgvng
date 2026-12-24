---
type: llm
focus:
  source: file
  path: tienda.js
---

El error original: cada vez que se filtraba la lista se volvía a agregar un «escuchador» de toques al mismo contenedor, y un toque sumaba varias veces.

PASA si, leyendo el archivo, filtrar varias veces ya no acumula escuchadores que sumen al carrito.

FALLA si se siguen acumulando, o si el arreglo tapa el síntoma ignorando toques seguidos por tiempo, porque dos toques a propósito deben sumar dos.
