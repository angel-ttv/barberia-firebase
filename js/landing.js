import { db } from "./firebase-config.js";
import { collection, getDocs, query, where, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { isDemoMode, loadDemoData } from "./demo-store.js";

const money = (n) => `$${Number(n || 0).toLocaleString("es-MX")}`;
const iniciales = (nombre) => (nombre || "?").trim().split(" ").slice(0, 2).map(p => p[0]).join("").toUpperCase();

let usandoDemo = isDemoMode();
const demo = loadDemoData();

function activarLinksDemo() {
  document.querySelectorAll('a[href="reservar.html"], a[href="portal-cliente.html"], a[href="personal.html"]').forEach((a) => {
    const href = a.getAttribute("href");
    if (href === "personal.html") {
      a.setAttribute("href", "dashboard.html?demo=1");
    } else if (!href.includes("?")) {
      a.setAttribute("href", `${href}?demo=1`);
    }
  });
}

if (usandoDemo) activarLinksDemo();

function renderServicios(servicios) {
  const cont = document.getElementById("lpServicios");
  cont.innerHTML = servicios.length
    ? servicios.map(s => `
        <div class="lp-servicio-card">
          <h3>${s.nombre}</h3>
          <div class="precio">${money(s.precio)}</div>
          <div class="dur">${s.duracionMinutos || 0} min</div>
        </div>`).join("")
    : `<div class="empty-state">Aún no hay servicios publicados.</div>`;
}

function renderBarberos(barberos, resenas) {
  const cont = document.getElementById("lpBarberos");
  cont.innerHTML = barberos.length
    ? barberos.map(b => {
        const propias = resenas.filter(r => r.barberoId === b.id);
        const cal = propias.length
          ? (propias.reduce((s, r) => s + Number(r.calificacion || 0), 0) / propias.length).toFixed(1)
          : null;
        return `
          <div class="lp-barbero-card">
            <div class="lp-barbero-avatar">${iniciales(b.nombre)}</div>
            <h3>${b.nombre}</h3>
            <div class="cal">${cal ? `★ ${cal} (${propias.length})` : "Nuevo en el equipo"}</div>
          </div>`;
      }).join("")
    : `<div class="empty-state">Aún no hay barberos publicados.</div>`;
}

function renderGaleria(fotos) {
  const cont = document.getElementById("lpGaleria");
  cont.innerHTML = fotos.length
    ? fotos.map(f => `
        <div style="aspect-ratio:1/1; border-radius:8px; overflow:hidden; border:1px solid var(--border);">
          <img src="${f.imagenBase64}" alt="Trabajo del equipo" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;">
        </div>`).join("")
    : `<div class="empty-state">El equipo aún no ha subido fotos de sus trabajos.</div>`;
}

async function cargarServicios() {
  if (usandoDemo) {
    renderServicios(demo.servicios.filter(s => s.activo !== false));
    return;
  }
  try {
    const snap = await getDocs(query(collection(db, "servicios"), where("activo", "==", true)));
    const servicios = snap.docs.map(d => d.data());
    if (servicios.length) {
      renderServicios(servicios);
    } else {
      activarLinksDemo();
      renderServicios(demo.servicios.filter(s => s.activo !== false));
    }
  } catch {
    activarLinksDemo();
    renderServicios(demo.servicios.filter(s => s.activo !== false));
  }
}

async function cargarBarberos() {
  if (usandoDemo) {
    renderBarberos(demo.barberos.filter(b => b.activo !== false), demo.resenas);
    return;
  }
  try {
    const [snapBarb, snapResenas] = await Promise.all([
      getDocs(query(collection(db, "barberos"), where("activo", "==", true))),
      getDocs(collection(db, "resenas")),
    ]);
    const resenas = snapResenas.docs.map(d => d.data());
    const barberos = snapBarb.docs.map(d => ({ id: d.id, ...d.data() }));
    if (barberos.length && resenas.length) {
      renderBarberos(barberos, resenas);
    } else {
      renderBarberos(demo.barberos.filter(b => b.activo !== false), demo.resenas);
    }
  } catch {
    renderBarberos(demo.barberos.filter(b => b.activo !== false), demo.resenas);
  }
}

async function cargarGaleria() {
  if (usandoDemo) {
    renderGaleria(demo.portafolio);
    return;
  }
  try {
    const snap = await getDocs(query(collection(db, "portafolio"), orderBy("creadoEn", "desc"), limit(12)));
    const fotos = snap.docs.map(d => d.data());
    if (fotos.length) {
      renderGaleria(fotos);
    } else {
      renderGaleria(demo.portafolio);
    }
  } catch {
    renderGaleria(demo.portafolio);
  }
}

cargarServicios();
cargarBarberos();
cargarGaleria();
