import { supabase } from "./supabase.js";

window.login = async function () {
  const emailVal = document.getElementById("email").value;
  const passVal = document.getElementById("password").value;
  const error = document.getElementById("error");

  error.textContent = "";

  const { error: err } = await supabase.auth.signInWithPassword({
    email: emailVal,
    password: passVal
  });

  if (err) {
    error.textContent = "Correo o contraseña incorrectos";
  } else {
    location.href = "panel.html";
  }
};

window.resetPassword = async function () {
  const emailVal = document.getElementById("email").value;

  if (!emailVal) {
    alert("Escribe tu correo primero");
    return;
  }

  await supabase.auth.resetPasswordForEmail(emailVal);
  alert("Correo de recuperación enviado");
};
