import { supabase } from "./supabase.js";

const contenedor = document.getElementById("productos");

// 🛒 CARRITO
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// Actualiza contador del carrito
function actualizarContador() {
  const contador = document.getElementById("carritoCount");
  if (contador) {
    contador.textContent = carrito.reduce((sum, p) => sum + p.cantidad, 0);
  }
}

// Guardar carrito en localStorage y actualizar contador
function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
  actualizarContador();
}

// ➕ AGREGAR AL CARRITO
window.agregarCarrito = function (p) {
  const existe = carrito.find(item => item.productId === p.productId);

  if (existe) {
    existe.cantidad++;
  } else {
    carrito.push({
      productId: p.productId, // ID tipo VEST001
      nombre: p.name,
      precio: p.price,
      talla: p.size,
      color: p.color,
      image: p.image,
      cantidad: 1
    });
  }

  guardarCarrito();
};

// ❌ ELIMINAR DEL CARRITO
window.eliminarDelCarrito = function (id) {
  carrito = carrito.filter(p => p.productId !== id);
  guardarCarrito();
};

// Cargar productos desde Supabase
async function cargarProductos() {
  contenedor.innerHTML = "Cargando productos...";
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true);

  if (error) {
    contenedor.innerHTML = "Error al cargar productos";
    console.error(error);
    return;
  }

  contenedor.innerHTML = "";

  data.forEach(p => {
    if (p.stock > 0) {
      contenedor.innerHTML += `
        <div class="card">
          <img src="${p.image}" style="width:100px; height:auto; border-radius:6px">
          <h3>${p.name}</h3>
          <p><b>Precio:</b> $${p.price}</p>
          <p><b>Talla:</b> ${p.size}</p>
          <p><b>Color:</b> ${p.color}</p>

          <button onclick='agregarCarrito(${JSON.stringify(p)})'>Agregar</button>
          <button onclick="eliminarDelCarrito('${p.productId}')">Eliminar</button>
        </div>
      `;
    }
  });
}

// Facebook link
document.getElementById('fb-link').href = "https://www.facebook.com/mariangelis.magdariaga";

// Inicializar
cargarProductos();
actualizarContador();
