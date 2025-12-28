document.addEventListener("DOMContentLoaded", () => { 
  const contenedor = document.getElementById("carritoContenido");
  let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

  // Guardar carrito y actualizar contador
  function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));
    actualizarContador();
  }

  function actualizarContador() {
    const contador = document.getElementById("carritoCount");
    if (contador) {
      contador.textContent = carrito.reduce((sum, p) => sum + p.cantidad, 0);
    }
  }

  // Renderizar carrito
  function renderCarrito() {
    contenedor.innerHTML = "";

    if (carrito.length === 0) {
      contenedor.innerHTML = "<p>🛒 Carrito vacío</p>";
      return;
    }

    let total = 0;

    carrito.forEach(p => {
      total += p.precio * p.cantidad;

      contenedor.innerHTML += `
        <div style="
          border:1px solid #ccc;
          padding:10px;
          margin-bottom:10px;
          display:flex;
          gap:12px;
          align-items:center
        ">
          <img src="${p.image}" alt="${p.nombre}" style="width:100px; height:auto; border-radius:6px">
          <div>
            <b>${p.nombre}</b><br>
            Precio: $${p.precio}<br>
            Talla: ${p.talla}<br>
            Color: ${p.color}<br>
            Cantidad: ${p.cantidad}<br><br>
            <button onclick="eliminarpieza('${p.productId}')">-</button>
            <button onclick="agregarPieza('${p.productId}')">+</button>
            <button onclick="eliminarDelCarrito('${p.productId}')">Eliminar</button>
          </div>
        </div>
      `;
    });

    contenedor.innerHTML += `
      <hr>
      <h3>Total sin mensajería: $${total}</h3>
      <button onclick="confirmarPedido()">Confirmar pedido con domicilio por WhatsApp</button>
      <button onclick="reserva()">Reservar por WhatsApp para compra en tienda</button>
    `;
  }

  // Botones +
  window.agregarPieza = function (id) {
    const item = carrito.find(p => p.productId === id);
    if (!item) return;
    item.cantidad++;
    guardarCarrito();
    renderCarrito();
  };

  // Botones -
  window.eliminarpieza = function (id) {
    const item = carrito.find(p => p.productId === id);
    if (!item) return;

    if (item.cantidad > 1) item.cantidad--;
    else carrito = carrito.filter(p => p.productId !== id);

    guardarCarrito();
    renderCarrito();
  };

  // Eliminar completamente
  window.eliminarDelCarrito = function (id) {
    carrito = carrito.filter(p => p.productId !== id);
    guardarCarrito();
    renderCarrito();
  };

  // WhatsApp pedido a domicilio
  window.confirmarPedido = function () {
    if (carrito.length === 0) return alert("El carrito está vacío");

    const direccion = prompt("Escribe tu dirección:");
    if (!direccion) return;

    let mensaje = "Pedido:%0A";
    let total = 0;

    carrito.forEach(p => {
      mensaje += `${p.nombre}, ID: ${p.productId}, $${p.precio} x ${p.cantidad}, Talla: ${p.talla}, Color: ${p.color}%0A`;
      total += p.precio * p.cantidad;
    });

    mensaje += `%0ATotal sin mensajería: $${total}%0ADirección: ${direccion}`;

    const telefono = "5356598496"; // Cambia por tu número
    window.open(`https://wa.me/${telefono}?text=${mensaje}`, "_blank");

    carrito = [];
    guardarCarrito();
    renderCarrito();
  };

  // WhatsApp reserva en tienda
  window.reserva = function () {
    if (carrito.length === 0) return alert("El carrito está vacío");

    let mensaje = "Pedido:%0A";
    let total = 0;

    carrito.forEach(p => {
      mensaje += `${p.nombre}, ID: ${p.productId}, $${p.precio} x ${p.cantidad}, Talla: ${p.talla}, Color: ${p.color}%0A`;
      total += p.precio * p.cantidad;
    });

    mensaje += `%0ATotal: $${total}%0ADeseo realizar esta reserva en la tienda, envíeme su dirección:`;

    const telefono = "5356598496"; // Cambia por tu número
    window.open(`https://wa.me/${telefono}?text=${mensaje}`, "_blank");

    carrito = [];
    guardarCarrito();
    renderCarrito();
  };

  // Inicializar
  renderCarrito();
  actualizarContador();
});
