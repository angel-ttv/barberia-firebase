// ═══════════════════════════════════════════════════════════
// Nivara Barber Shop — Almacén de Demo Interactiva (localStorage)
// Permite probar landing, reservas, portal cliente y dashboard
// sin necesidad de configurar Firebase primero.
// ═══════════════════════════════════════════════════════════

const STORAGE_KEY = "nivara_barber_demo_v1";

export function isDemoMode() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("demo") === "1") {
    sessionStorage.setItem("nivara_barber_demo", "1");
    return true;
  }
  if (params.get("demo") === "0") {
    sessionStorage.removeItem("nivara_barber_demo");
    return false;
  }
  return sessionStorage.getItem("nivara_barber_demo") === "1";
}

export function demoUrl(page) {
  return `${page}?demo=1`;
}

function hoyISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function makeTrabajoSvg(titulo, subtitulo, bg1, bg2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill="url(#g)"/>
    <circle cx="300" cy="240" r="96" fill="none" stroke="#d6ba8b" stroke-width="3" opacity="0.65"/>
    <text x="300" y="255" text-anchor="middle" fill="#f7f4ee" font-family="sans-serif" font-size="68" font-weight="700">✂</text>
    <text x="300" y="405" text-anchor="middle" fill="#f7f4ee" font-family="sans-serif" font-size="30" font-weight="700">${titulo}</text>
    <text x="300" y="446" text-anchor="middle" fill="#d6ba8b" font-family="sans-serif" font-size="20">${subtitulo}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getInitialDemoData() {
  const hoy = hoyISO(0);
  const ayer = hoyISO(-1);
  return {
    barberos: [
      { id: "b1", nombre: "Mateo Morales", telefono: "998 214 5510", comision: 45, activo: true },
      { id: "b2", nombre: "Diego Canul", telefono: "998 391 0822", comision: 40, activo: true },
      { id: "b3", nombre: "Emilio Paredes", telefono: "998 104 7739", comision: 40, activo: true },
    ],
    servicios: [
      { id: "s1", nombre: "Corte Clásico & Styling", precio: 220, duracionMinutos: 30, activo: true },
      { id: "s2", nombre: "Fade + Barba Completa", precio: 350, duracionMinutos: 45, activo: true },
      { id: "s3", nombre: "Afeitado Tradicional (Toalla Caliente)", precio: 200, duracionMinutos: 30, activo: true },
      { id: "s4", nombre: "Corte Niño / Escolar", precio: 170, duracionMinutos: 25, activo: true },
    ],
    citas: [
      {
        id: "c1",
        clienteUid: "demo-cliente",
        clienteNombre: "Carlos Mendoza",
        clienteTelefono: "998 412 8890",
        fecha: hoy,
        hora: "11:00",
        barberoId: "b1",
        servicioId: "s2",
        estado: "confirmada",
        origen: "portal-cliente",
      },
      {
        id: "c2",
        clienteUid: "otro-1",
        clienteNombre: "Luis Fernando Uc",
        clienteTelefono: "998 188 3201",
        fecha: hoy,
        hora: "13:30",
        barberoId: "b2",
        servicioId: "s1",
        estado: "pendiente",
        origen: "portal-cliente",
      },
      {
        id: "c3",
        clienteUid: "demo-cliente",
        clienteNombre: "Carlos Mendoza",
        clienteTelefono: "998 412 8890",
        fecha: ayer,
        hora: "17:00",
        barberoId: "b1",
        servicioId: "s1",
        estado: "completada",
        origen: "portal-cliente",
      },
    ],
    pagos: [
      { id: "p1", barberoId: "b1", monto: 350, fecha: hoy, metodo: "tarjeta", comisionBarbero: 158 },
      { id: "p2", barberoId: "b2", monto: 220, fecha: hoy, metodo: "efectivo", comisionBarbero: 88 },
      { id: "p3", barberoId: "b1", monto: 220, fecha: ayer, metodo: "transferencia", comisionBarbero: 99 },
      { id: "p4", barberoId: "b3", monto: 350, fecha: ayer, metodo: "efectivo", comisionBarbero: 140 },
    ],
    resenas: [
      { id: "r1", citaId: "r-old-1", barberoId: "b1", clienteUid: "otro-1", clienteNombre: "Andrés", calificacion: 5, comentario: "Excelente fade y muy puntual.", fecha: ayer },
      { id: "r2", citaId: "r-old-2", barberoId: "b2", clienteUid: "otro-2", clienteNombre: "Raúl", calificacion: 5, comentario: "Buen trato y limpieza.", fecha: ayer },
      { id: "r3", citaId: "r-old-3", barberoId: "b3", clienteUid: "otro-3", clienteNombre: "Iván", calificacion: 4, comentario: "Muy buen corte clásico.", fecha: ayer },
    ],
    portafolio: [
      { id: "f1", barberoId: "b1", imagenBase64: makeTrabajoSvg("Low Fade + Barba", "Por Mateo Morales", "#1c1a17", "#3b2f24"), subidoPorUid: "demo-owner" },
      { id: "f2", barberoId: "b2", imagenBase64: makeTrabajoSvg("Skin Fade Texturizado", "Por Diego Canul", "#1f2937", "#2c4a6e"), subidoPorUid: "demo-owner" },
      { id: "f3", barberoId: "b3", imagenBase64: makeTrabajoSvg("Corte Clásico Navaja", "Por Emilio Paredes", "#2b1d1d", "#6e2424"), subidoPorUid: "demo-owner" },
    ],
    usuarios: [
      { id: "uid-dueno-demo", nombre: "Dueño Demo", rol: "dueño", barberoId: null },
      { id: "uid-mateo-demo", nombre: "Mateo Morales", rol: "barbero", barberoId: "b1" },
    ],
  };
}

export function loadDemoData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const initial = getInitialDemoData();
  saveDemoData(initial);
  return initial;
}

export function saveDemoData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function resetDemoData() {
  const initial = getInitialDemoData();
  saveDemoData(initial);
  return initial;
}

export function nextDemoId(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}
