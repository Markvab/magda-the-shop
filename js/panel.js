import { supabase } from "./supabase.js";

/* 🔐 PROTECCIÓN DEL PANEL */
(async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) location.replace("login.html");
})();

/* VARIABLES GLOBALES */
let productoActual = null;

/* -------------------- BUSCAR PRODUCTO -------------------- */
document.getElementById("btnBuscar").onclick = async () => {
  const idBuscado = document.getElementById("searchId").value.trim();
  const resultado = document.getElementById("resultado");

  if (!idBuscado) {
    resultado.innerHTML = "Escribe un ID para buscar";
    return;
  }

  resultado.innerHTML = "Buscando...";

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("productId", idBuscado)
    .eq("active", true);

  if (error) {
    console.error(error);
    resultado.innerHTML = "Error al buscar producto";
    return;
  }

  if (!data || data.length === 0) {
    resultado.innerHTML = "Producto no encontrado";
    return;
  }

  const p = data[0];
  productoActual = p;

  resultado.innerHTML = `
    <img src="${p.image}" 
         style="max-width:200px; display:block; margin-bottom:10px; border-radius:10px;">
    <input id="eName" value="${p.name}" placeholder="Nombre">
    <input id="ePrice" type="number" value="${p.price}" placeholder="Precio">
    <input id="eSize" value="${p.size}" placeholder="Talla">
    <input id="eColor" value="${p.color}" placeholder="Color">
    <p>Stock: ${p.stock}</p>
    <button id="btnGuardar">Guardar cambios</button>
    <button id="btnVender">Confirmar venta</button>
    <button id="btnEliminar">Eliminar producto</button>
  `;

  document.getElementById("btnGuardar").onclick = guardarCambios;
  document.getElementById("btnVender").onclick = confirmarVenta;
  document.getElementById("btnEliminar").onclick = eliminarProducto;
};

/* -------------------- GUARDAR CAMBIOS -------------------- */
async function guardarCambios() {
  if (!productoActual) return;

  const name = document.getElementById("eName").value;
  const price = Number(document.getElementById("ePrice").value);
  const size = document.getElementById("eSize").value;
  const color = document.getElementById("eColor").value;

  const { error } = await supabase
    .from("products")
    .update({ name, price, size, color })
    .eq("id", productoActual.id);

  if (error) {
    alert("Error al guardar cambios");
    console.error(error);
    return;
  }

  alert("Cambios guardados");
}

/* -------------------- CONFIRMAR VENTA -------------------- */
async function confirmarVenta() {
  if (!productoActual) return;

  const cantidad = Number(prompt("¿Cuántas unidades se vendieron?"));
  if (!cantidad || cantidad <= 0 || cantidad > productoActual.stock) {
    alert("Cantidad inválida");
    return;
  }

  if (cantidad === productoActual.stock) {
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productoActual.id);

    if (error) {
      alert("Error al eliminar producto");
      console.error(error);
      return;
    }

    alert("Producto eliminado (sin stock)");
  } else {
    const { error } = await supabase
      .from("products")
      .update({ stock: productoActual.stock - cantidad })
      .eq("id", productoActual.id);

    if (error) {
      alert("Error al actualizar stock");
      console.error(error);
      return;
    }

    alert("Venta registrada");
  }

  document.getElementById("resultado").innerHTML = "";
  productoActual = null;
}

/* -------------------- ELIMINAR PRODUCTO -------------------- */
async function eliminarProducto() {
  if (!productoActual) return;

  const confirmar = confirm("¿Seguro que deseas eliminar este producto?");
  if (!confirmar) return;

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productoActual.id);

  if (error) {
    alert("Error al eliminar producto");
    console.error(error);
    return;
  }

  alert("Producto eliminado correctamente");
  document.getElementById("resultado").innerHTML = "";
  productoActual = null;
}

/* -------------------- GENERAR ID AUTOMÁTICO -------------------- */
async function generarId() {
  const { data: productos, error } = await supabase
    .from("products")
    .select("productId");

  if (error) {
    console.error(error);
    return "VEST001";
  }

  let max = 0;
  productos.forEach(p => {
    if (p.productId?.startsWith("VEST")) {
      const n = parseInt(p.productId.replace("VEST",""));
      if (n > max) max = n;
    }
  });

  return `VEST${String(max + 1).padStart(3, "0")}`;
}

/* -------------------- SUBIR IMAGEN A CLOUDINARY -------------------- */
async function subirImagen(file) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", "web_unsigned");

  const res = await fetch(
    "https://api.cloudinary.com/v1_1/dzptruimc/image/upload",
    { method: "POST", body: fd }
  );

  const data = await res.json();
  return data.secure_url;
}

/* -------------------- INSERTAR NUEVA PRENDA -------------------- */
document.getElementById("btnInsertar").onclick = async () => {
  const file = document.getElementById("newImage").files[0];
  if (!file) return alert("Falta imagen");

  const name = document.getElementById("newName").value;
  const price = Number(document.getElementById("newPrice").value);
  const size = document.getElementById("newSize").value;
  const color = document.getElementById("newColor").value;
  const stock = Number(document.getElementById("newStock").value);

  if (!name || !price || !size || !color || !stock) {
    return alert("Todos los campos son obligatorios");
  }

  // Subir imagen
  const imgURL = await subirImagen(file);

  // Generar ID automático
  const productId = await generarId();

  // Insertar en Supabase
  const { error } = await supabase
    .from("products")
    .insert([{
      productId,
      name,
      price,
      size,
      color,
      stock,
      image: imgURL,
      active: true
    }]);

  if (error) {
    alert("Error al crear prenda");
    console.error(error);
    return;
  }

  // Limpiar campos
  document.getElementById("newName").value = "";
  document.getElementById("newPrice").value = "";
  document.getElementById("newSize").value = "";
  document.getElementById("newColor").value = "";
  document.getElementById("newStock").value = "";
  document.getElementById("newImage").value = "";

  alert(`Prenda creada con ID ${productId}`);
};

/* -------------------- CERRAR SESIÓN -------------------- */
document.getElementById("btnLogout").onclick = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    alert("Error al cerrar sesión");
    console.error(error);
  } else {
    location.href = "login.html";
  }
};
