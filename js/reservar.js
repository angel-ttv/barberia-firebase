import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import {
  collection, addDoc, getDocs, getDoc, doc, query, where, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { isDemoMode, loadDemoData, saveDemoData, nextDemoId } from "./demo-store.js";

const $ = (id) => document.getElementById(id);
const demoMode = isDemoMode();

function toast(msg, isError = false) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.toggle("error", isError);
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}

let clientePerfil = null;
let servicios = [];
let barberos = [];

const selServicio = $("servicio");
const selBarbero = $("barbero");
$("fecha").min = new Date().toISOString().slice(0, 10);
if (!$("fecha").value) $("fecha").value = new Date().toISOString().slice(0, 10);
if (!$("hora").value) $("hora").value = "16:00";

function poblarSelects() {
  selServicio.innerHTML = servicios.length
    ? servicios.map(s => `<option value="${s.id}">${s.nombre} — $${s.precio}</option>`).join("")
    : `<option value="">Sin servicios disponibles</option>`;

  selBarbero.innerHTML = barberos.length
    ? barberos.map(b => `<option value="${b.id}">${b.nombre}</option>`).join("")
    : `<option value="">Sin barberos disponibles</option>`;
}

if (demoMode) {
  clientePerfil = { nombre: "Carlos Mendoza (Demo)", telefono: "998 412 8890" };
  $("saludoCliente").textContent = "Hola, Carlos (Demo)";
  document.querySelectorAll('a[href="portal-cliente.html"]').forEach(a => a.setAttribute("href", "portal-cliente.html?demo=1"));
  $("logoutLink").textContent = "Volver al inicio";
  $("logoutLink").setAttribute("href", "index.html?demo=1");
  $("logoutLink").addEventListener("click", (e) => {
    e.preventDefault();
    window.location.href = "index.html?demo=1";
  });

  const data = loadDemoData();
  servicios = data.servicios.filter(s => s.activo !== false);
  barberos = data.barberos.filter(b => b.activo !== false);
  poblarSelects();
} else {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      window.location.href = "cliente-login.html?next=reservar.html";
      return;
    }
    const snap = await getDoc(doc(db, "clientes", user.uid));
    clientePerfil = snap.exists() ? snap.data() : { nombre: user.email, telefono: "" };
    $("saludoCliente").textContent = `Hola, ${clientePerfil.nombre.split(" ")[0]}`;
    cargarCatalogos();
  });

  $("logoutLink").addEventListener("click", (e) => {
    e.preventDefault();
    signOut(auth).then(() => window.location.href = "cliente-login.html");
  });
}

async function cargarCatalogos() {
  try {
    const [snapServ, snapBarb] = await Promise.all([
      getDocs(query(collection(db, "servicios"), where("activo", "==", true))),
      getDocs(query(collection(db, "barberos"), where("activo", "==", true))),
    ]);
    servicios = snapServ.docs.map(d => ({ id: d.id, ...d.data() }));
    barberos = snapBarb.docs.map(d => ({ id: d.id, ...d.data() }));
    poblarSelects();
  } catch {
    $("formError").textContent = "No se pudo cargar el catálogo. Intenta de nuevo más tarde.";
    $("formError").classList.add("show");
  }
}

$("bookingForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errorBox = $("formError");
  errorBox.classList.remove("show");

  if (!servicios.length || !barberos.length) {
    errorBox.textContent = "Este negocio aún no tiene servicios o barberos disponibles.";
    errorBox.classList.add("show");
    return;
  }

  const btn = $("bookBtn");
  btn.disabled = true;
  btn.textContent = "Enviando...";

  try {
    if (demoMode) {
      const data = loadDemoData();
      data.citas.unshift({
        id: nextDemoId("c"),
        clienteUid: "demo-cliente",
        clienteNombre: clientePerfil.nombre,
        clienteTelefono: clientePerfil.telefono,
        servicioId: selServicio.value,
        barberoId: selBarbero.value,
        fecha: $("fecha").value,
        hora: $("hora").value,
        estado: "pendiente",
        origen: "portal-cliente",
      });
      saveDemoData(data);
      toast("Cita guardada en Modo Demo");
    } else {
      await addDoc(collection(db, "citas"), {
        clienteUid: auth.currentUser.uid,
        clienteNombre: clientePerfil.nombre,
        clienteTelefono: clientePerfil.telefono,
        servicioId: selServicio.value,
        barberoId: selBarbero.value,
        fecha: $("fecha").value,
        hora: $("hora").value,
        estado: "pendiente",
        origen: "portal-cliente",
        creadaEn: serverTimestamp(),
      });
    }

    $("bookingForm").classList.add("hidden");
    $("confirmBox").classList.remove("hidden");
  } catch (err) {
    errorBox.textContent = "No se pudo enviar tu reserva: " + err.message;
    errorBox.classList.add("show");
  } finally {
    btn.disabled = false;
    btn.textContent = "Confirmar reserva";
  }
});
