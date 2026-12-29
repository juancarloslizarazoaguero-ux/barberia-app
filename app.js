/* =====================================================================
   App local completa para barbería:
   catálogo, equipo, galería, reseñas, citas, disponibilidad, WhatsApp,
   consulta/cancelación, panel Admin (citas, estadísticas y configuración).
   Los datos y los cambios de configuración se guardan en localStorage.
   ===================================================================== */
(function () {
  const CITAS_KEY = "barberia_citas_v1";
  const CONFIG_KEY = "barberia_config_v1";
  const ESTADOS = ["pendiente", "confirmada", "completada", "cancelada"];
  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const ICONS = {
    corte: "✂️", barba: "🪒", combo: "✨", infantil: "🧒",
    cejas: "👁️", completo: "💈", lavado: "🫧", tintura: "🎨"
  };
  const ICONS_CAT = { Cabello: "✂️", Barba: "🪒", Combos: "✨", Extras: "💇" };

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const money = (n) => "$" + Number(n || 0).toLocaleString("es-CO");
  const digits = (s) => String(s || "").replace(/\D/g, "");
  const todayISO = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  };
  const sumarDias = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  };
  const fechaBonita = (iso) => {
    const [y, m, d] = String(iso || "").split("-");
    return d ? `${d}/${m}/${y}` : iso;
  };
  const horaBonita = (h) => {
    const [hh, mm] = String(h || "0:0").split(":").map(Number);
    const ampm = hh >= 12 ? "p.m." : "a.m.";
    return `${hh % 12 || 12}:${String(mm || 0).padStart(2, "0")} ${ampm}`;
  };
  const esPasada = (fecha, hora) => {
    if (fecha > todayISO()) return false;
    if (fecha < todayISO()) return true;
    const [h, m] = String(hora).split(":").map(Number);
    const now = new Date();
    return h * 60 + m <= now.getHours() * 60 + now.getMinutes();
  };
  const diaCerrado = (fecha) =>
    (CFG.diasCerrados || []).includes(new Date(fecha + "T12:00:00").getDay());
  const waUrl = (mensaje) =>
    `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(mensaje)}`;

  /* ---------- Configuración y datos ---------- */
  let CFG = cargarConfig();
  let categoriaActiva = "Todas";
  let draft = null;

  function cargarConfig() {
    const base = clone(window.BARBERIA_CONFIG);
    try {
      const over = JSON.parse(localStorage.getItem(CONFIG_KEY) || "null");
      return over ? Object.assign(base, over) : base;
    } catch { return base; }
  }
  function guardarConfig(cfg) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    CFG = cargarConfig();
  }
  const cargar = () => {
    try { return JSON.parse(localStorage.getItem(CITAS_KEY) || "[]"); }
    catch { return []; }
  };
  const guardar = (citas) => localStorage.setItem(CITAS_KEY, JSON.stringify(citas));

  const barberos = () => [{ id: "cualquiera", nombre: "Cualquiera" }].concat(CFG.barberos || []);
  const barberoNombre = (id) => {
    if (id === "cualquiera") return "Cualquiera";
    const b = (CFG.barberos || []).find((x) => x.id === id || x.nombre === id);
    return b ? b.nombre : id;
  };
  const mismoBarbero = (a, b) =>
    String(a).toLowerCase() === String(b).toLowerCase() ||
    barberoNombre(a).toLowerCase() === String(b).toLowerCase() ||
    barberoNombre(b).toLowerCase() === String(a).toLowerCase();
  const servicioPorId = (id) => (CFG.servicios || []).find((s) => s.id === id);

  /* ---------- Tema y contenido público ---------- */
  function aplicarTema() {
    const c = CFG.colores || {};
    const root = document.documentElement.style;
    if (c.principal) { root.setProperty("--red", c.principal); root.setProperty("--red-dark", c.principal); }
    if (c.acento) root.setProperty("--gold", c.acento);
    if (c.oscuro) root.setProperty("--dark", c.oscuro);
  }

  function renderContenido() {
    aplicarTema();
    document.title = `${CFG.negocio} · Agendar cita`;
    $("#brand-name").textContent = CFG.negocio;
    $("#brand-slogan").textContent = CFG.eslogan;
    $("#hero-title").textContent = `Agenda tu cita en ${CFG.negocio}`;
    $("#hero-text").textContent = `Elige tu servicio, selecciona horario y recibe la confirmación directamente por WhatsApp en ${CFG.ciudad}.`;
    $("#info-location").textContent = `${CFG.direccion} · ${CFG.ciudad}`;
    $("#info-hours").textContent = CFG.horario;
    $("#info-phone").textContent = CFG.telefono;
    $("#footer-name").textContent = CFG.negocio;
    $("#footer-info").textContent = `${CFG.direccion} · ${CFG.ciudad} · ${CFG.horario} · Tel. ${CFG.telefono}`;
    $("#hero-badges").innerHTML = [
      "✓ Agenda en 1 minuto",
      "✓ Confirmación por WhatsApp",
      "✓ Horarios en tiempo real"
    ].map((t) => `<span>${t}</span>`).join("");

    const waGeneral = waUrl((CFG.mensajeWhatsApp || "Hola {negocio}, quisiera información.").replace("{negocio}", CFG.negocio));
    ["#hero-wa", "#footer-wa", "#float-wa"].forEach((id) => { $(id).href = waGeneral; });

    // Categorías
    const cats = ["Todas"].concat([...new Set((CFG.servicios || []).map((s) => s.categoria).filter(Boolean))]);
    if (!cats.includes(categoriaActiva)) categoriaActiva = "Todas";
    $("#category-chips").innerHTML = cats.map((c) =>
      `<button type="button" class="chip ${c === categoriaActiva ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");

    // Servicios
    const servicios = (CFG.servicios || []).filter((s) => categoriaActiva === "Todas" || s.categoria === categoriaActiva);
    $("#services-grid").innerHTML = servicios.map((s) => `
      <article class="service-card">
        <div class="service-icon" aria-hidden="true">${ICONS[s.id] || ICONS_CAT[s.categoria] || "💈"}</div>
        <span class="service-cat">${esc(s.categoria || "Servicio")}</span>
        <h3>${esc(s.nombre)}</h3>
        <p>${esc(s.descripcion)}</p>
        <div class="service-foot">
          <div>
            <div class="service-price">${money(s.precio)}</div>
            <div class="service-time">${Number(s.duracion || 0)} min aprox.</div>
          </div>
          <button type="button" class="service-pick" data-servicio="${esc(s.id)}">Elegir →</button>
        </div>
      </article>`).join("") || `<p class="empty">No hay servicios en esta categoría.</p>`;

    // Equipo
    $("#team-grid").innerHTML = (CFG.barberos || []).map((b) => `
      <article class="team-card">
        <div class="avatar">${esc(b.iniciales || String(b.nombre || "?").slice(0, 2).toUpperCase())}</div>
        <h3>${esc(b.nombre)}</h3>
        <p>${esc(b.especialidad || "Atención profesional")}</p>
        <button type="button" class="btn btn-outline btn-sm" data-barbero="${esc(b.id)}">Agendar con ${esc(b.nombre)}</button>
      </article>`).join("") || `<p class="empty">Agrega barberos desde el panel Admin.</p>`;

    // Galería
    $("#gallery-grid").innerHTML = (CFG.galeria || []).map((g) => `
      <div class="gallery-item" style="background:${esc(g.tono || "#2b2420")}">
        <div class="g-emoji" aria-hidden="true">${esc(g.emoji || "💈")}</div>
        <strong>${esc(g.titulo)}</strong>
        <small>${esc(g.descripcion)}</small>
      </div>`).join("");

    // Reseñas
    $("#reviews-grid").innerHTML = (CFG.resenas || []).map((r) => `
      <article class="review-card">
        <div class="stars" aria-label="${Number(r.estrellas || 5)} de 5 estrellas">${"★".repeat(Number(r.estrellas || 5))}${"☆".repeat(5 - Number(r.estrellas || 5))}</div>
        <p>“${esc(r.texto)}”</p>
        <strong>— ${esc(r.nombre)}</strong>
      </article>`).join("");

    // Selects del formulario
    $("#servicio").innerHTML =
      `<option value="">Selecciona un servicio</option>` +
      (CFG.servicios || []).map((s) => `<option value="${esc(s.id)}">${esc(s.nombre)} — ${money(s.precio)}</option>`).join("");
    $("#barbero").innerHTML = barberos().map((b) =>
      `<option value="${esc(b.id)}">${esc(b.nombre)}</option>`).join("");

    const fechaInput = $("#fecha");
    fechaInput.min = todayISO();
    if (!fechaInput.value || fechaInput.value < todayISO()) fechaInput.value = todayISO();
    actualizarHoras();
  }

  /* ---------- Disponibilidad ---------- */
  function ocupado(fecha, hora, barbero) {
    const activas = cargar().filter((c) => c.estado !== "cancelada" && c.fecha === fecha && c.hora === hora);
    if (barbero === "cualquiera") {
      return (CFG.barberos || []).every((b) => activas.some((c) => mismoBarbero(c.barbero, b.id)));
    }
    return activas.some((c) => mismoBarbero(c.barbero, barbero));
  }

  function actualizarHoras() {
    const fecha = $("#fecha").value;
    const barbero = $("#barbero").value;
    const sel = $("#hora");
    const previo = sel.value;
    sel.innerHTML = `<option value="">Selecciona una hora</option>`;
    (CFG.horas || []).forEach((h) => {
      const op = document.createElement("option");
      op.value = h;
      op.textContent = horaBonita(h);
      const cerrado = !fecha || diaCerrado(fecha) || esPasada(fecha, h);
      const tomado = !cerrado && ocupado(fecha, h, barbero);
      op.disabled = cerrado || tomado;
      if (cerrado) op.textContent += " (no disponible)";
      else if (tomado) op.textContent += " (ocupado)";
      sel.appendChild(op);
    });
    const prev = sel.querySelector(`option[value="${previo}"]`);
    if (prev && !prev.disabled) sel.value = previo;
  }

  $("#fecha").addEventListener("change", actualizarHoras);
  $("#barbero").addEventListener("change", actualizarHoras);

  $("#category-chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-cat]");
    if (!chip) return;
    categoriaActiva = chip.dataset.cat;
    renderContenido();
  });

  $("#services-grid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-servicio]");
    if (!btn) return;
    $("#servicio").value = btn.dataset.servicio;
    $("#cita").scrollIntoView({ behavior: "smooth" });
  });

  $("#team-grid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-barbero]");
    if (!btn) return;
    $("#barbero").value = btn.dataset.barbero;
    actualizarHoras();
    $("#cita").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- Agendar cita ---------- */
  $("#booking-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = $("#form-msg");
    msg.className = "form-msg";
    msg.textContent = "";

    const nombre = $("#cliente").value.trim();
    const telefono = $("#telefono").value.trim();
    const nota = $("#nota").value.trim();
    const servicio = servicioPorId($("#servicio").value);
    const barbero = $("#barbero").value;
    const fecha = $("#fecha").value;
    const hora = $("#hora").value;

    if (!nombre || digits(telefono).length < 7) { msg.textContent = "Ingresa tu nombre y un teléfono válido."; return; }
    if (!servicio) { msg.textContent = "Selecciona un servicio."; return; }
    if (!fecha || fecha < todayISO()) { msg.textContent = "Selecciona una fecha válida."; return; }
    if (diaCerrado(fecha)) { msg.textContent = "Ese día el negocio está cerrado. Elige otra fecha."; return; }
    if (!hora) { msg.textContent = "Selecciona una hora disponible."; return; }
    if (esPasada(fecha, hora)) { msg.textContent = "Esa hora ya pasó. Elige otra."; return; }
    if (ocupado(fecha, hora, barbero)) {
      msg.textContent = "Ese horario ya fue tomado. Elige otro.";
      actualizarHoras(); return;
    }

    const cita = {
      id: Date.now(),
      nombre, telefono, telefonoDigitos: digits(telefono),
      servicioId: servicio.id, servicio: servicio.nombre, precio: servicio.precio,
      barbero, barberoNombre: barberoNombre(barbero),
      fecha, hora, nota, estado: "pendiente", creado: new Date().toISOString()
    };
    const citas = cargar();
    citas.push(cita);
    guardar(citas);

    const texto = `Hola ${CFG.negocio}, quiero confirmar mi cita:\n` +
      `• Nombre: ${nombre}\n` +
      `• Teléfono: ${telefono}\n` +
      `• Servicio: ${servicio.nombre} (${money(servicio.precio)})\n` +
      `• Barbero: ${barberoNombre(barbero)}\n` +
      `• Fecha: ${fechaBonita(fecha)}\n` +
      `• Hora: ${horaBonita(hora)}` +
      (nota ? `\n• Nota: ${nota}` : "");

    window.open(waUrl(texto), "_blank", "noopener");
    msg.classList.add("ok");
    msg.textContent = "¡Cita registrada! Se abrió WhatsApp para que la confirmes.";
    e.target.reset();
    $("#fecha").value = todayISO();
    actualizarHoras();
    if (!$("#admin-content").hidden) renderAdmin();
  });

  /* ---------- Consulta del cliente ---------- */
  function renderLookup() {
    const tel = digits($("#lookup-tel").value);
    const box = $("#lookup-results");
    if (tel.length < 7) { box.innerHTML = `<p class="empty">Ingresa un teléfono para buscar.</p>`; return; }
    const encontradas = cargar().filter((c) => digits(c.telefono) === tel || digits(c.telefono).endsWith(tel));
    if (!encontradas.length) { box.innerHTML = `<p class="empty">No se encontraron citas con ese número.</p>`; return; }
    box.innerHTML = encontradas.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).map((c) => {
      const activa = c.estado !== "cancelada";
      return `<div class="cita-item">
        <div><strong>${esc(c.servicio)} · ${esc(barberoNombre(c.barbero))}</strong>
          <small>${fechaBonita(c.fecha)} a las ${horaBonita(c.hora)} · ${money(c.precio)}${c.nota ? " · " + esc(c.nota) : ""}</small></div>
        <div class="cita-right">
          <span class="badge ${esc(c.estado || "pendiente")}">${esc(c.estado || "pendiente")}</span>
          ${activa ? `<button type="button" class="link-btn" data-reagendar="${c.id}">Reagendar</button>
          <button type="button" class="del" data-cancelar="${c.id}">Cancelar</button>` : ""}
        </div>
      </div>`;
    }).join("");
  }
  $("#lookup-btn").addEventListener("click", renderLookup);
  $("#lookup-tel").addEventListener("keydown", (e) => { if (e.key === "Enter") renderLookup(); });
  $("#lookup-results").addEventListener("click", (e) => {
    const cancelar = e.target.closest("[data-cancelar]");
    if (cancelar) {
      if (!confirm("¿Seguro que deseas cancelar esta cita?")) return;
      const citas = cargar().map((c) => c.id === Number(cancelar.dataset.cancelar) ? Object.assign({}, c, { estado: "cancelada" }) : c);
      guardar(citas);
      actualizarHoras(); renderLookup(); renderAdmin(); return;
    }
    const re = e.target.closest("[data-reagendar]");
    if (re) {
      const cita = cargar().find((c) => c.id === Number(re.dataset.reagendar));
      if (!cita) return;
      guardar(cargar().filter((c) => c.id !== cita.id));
      $("#cliente").value = cita.nombre || "";
      $("#telefono").value = cita.telefono || "";
      $("#servicio").value = cita.servicioId || "";
      $("#barbero").value = cita.barbero || "cualquiera";
      $("#fecha").value = cita.fecha >= todayISO() ? cita.fecha : todayISO();
      $("#nota").value = cita.nota || "";
      actualizarHoras();
      $("#hora").value = "";
      renderLookup(); renderAdmin();
      $("#cita").scrollIntoView({ behavior: "smooth" });
      $("#form-msg").className = "form-msg";
      $("#form-msg").textContent = "Cita anterior liberada. Elige una nueva hora.";
    }
  });

  /* ---------- Panel de administración ---------- */
  const modal = $("#admin-modal");
  const abrirAdmin = () => {
    modal.hidden = false;
    $("#admin-pass").value = "";
    $("#login-msg").textContent = "";
    $("#admin-pass").focus();
  };
  const cerrarAdmin = () => { modal.hidden = true; };
  $("#open-admin").addEventListener("click", abrirAdmin);
  document.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", cerrarAdmin));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarAdmin(); });

  $("#login-btn").addEventListener("click", () => {
    const msg = $("#login-msg");
    if ($("#admin-pass").value === CFG.claveAdmin) {
      msg.textContent = "";
      $("#admin-login").hidden = true;
      $("#admin-content").hidden = false;
      openConfigTab();
      renderAdmin();
    } else msg.textContent = "Clave incorrecta.";
  });
  $("#admin-pass").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#login-btn").click(); });

  // Pestañas
  document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    ["citas", "stats", "config"].forEach((name) => { $("#tab-" + name).hidden = name !== tab.dataset.tab; });
    if (tab.dataset.tab === "config") openConfigTab();
    if (tab.dataset.tab === "stats") renderStats();
    if (tab.dataset.tab === "citas") renderAdmin();
  }));

  function renderAdmin() {
    const q = $("#admin-search").value.trim().toLowerCase();
    const fecha = $("#admin-filter").value;
    const estado = $("#admin-status-filter").value;
    let citas = cargar().sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    if (fecha) citas = citas.filter((c) => c.fecha === fecha);
    if (estado) citas = citas.filter((c) => (c.estado || "pendiente") === estado);
    if (q) citas = citas.filter((c) =>
      String(c.nombre).toLowerCase().includes(q) || digits(c.telefono).includes(digits(q) || "___") ||
      String(c.servicio).toLowerCase().includes(q));
    const box = $("#admin-list");
    if (!citas.length) { box.innerHTML = `<p class="empty">No hay citas que coincidan.</p>`; return; }
    box.innerHTML = citas.map((c) => `
      <div class="admin-row">
        <div>
          <strong>${fechaBonita(c.fecha)} · ${horaBonita(c.hora)}</strong>
          <small>${esc(c.nombre)} · ${esc(c.telefono)} · ${esc(c.servicio)} (${money(c.precio)}) · ${esc(barberoNombre(c.barbero))}${c.nota ? " · " + esc(c.nota) : ""}</small>
        </div>
        <div class="admin-row-actions">
          <select data-estado="${c.id}" aria-label="Estado de la cita">
            ${ESTADOS.map((s) => `<option value="${s}" ${(c.estado || "pendiente") === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
          <button type="button" class="del" data-borrar="${c.id}">Eliminar</button>
        </div>
      </div>`).join("");
  }

  $("#admin-search").addEventListener("input", renderAdmin);
  $("#admin-filter").addEventListener("change", renderAdmin);
  $("#admin-status-filter").addEventListener("change", renderAdmin);
  $("#admin-clear-filter").addEventListener("click", () => {
    $("#admin-search").value = ""; $("#admin-filter").value = ""; $("#admin-status-filter").value = ""; renderAdmin();
  });
  $("#admin-list").addEventListener("change", (e) => {
    const sel = e.target.closest("[data-estado]");
    if (!sel) return;
    guardar(cargar().map((c) => c.id === Number(sel.dataset.estado) ? Object.assign({}, c, { estado: sel.value }) : c));
    actualizarHoras(); renderLookup(); renderStats();
  });
  $("#admin-list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-borrar]");
    if (!btn) return;
    guardar(cargar().filter((c) => c.id !== Number(btn.dataset.borrar)));
    actualizarHoras(); renderAdmin(); renderLookup(); renderStats();
  });

  $("#admin-delete-all").addEventListener("click", () => {
    if (!confirm("¿Borrar TODAS las citas registradas en este equipo?")) return;
    guardar([]); actualizarHoras(); renderAdmin(); renderLookup(); renderStats();
  });

  $("#admin-demo").addEventListener("click", () => {
    if (cargar().length && !confirm("Esto reemplazará las citas actuales por datos de ejemplo. ¿Continuar?")) return;
    const citas = [];
    const svcs = CFG.servicios || [];
    const barbs = CFG.barberos || [];
    const nombres = ["Andrea López", "Carlos Ruiz", "Mateo Gómez", "Luis Martínez", "Julián Torres"];
    const base = Date.now();
    for (let i = 0; i < 5; i++) {
      const s = svcs[i % svcs.length];
      const b = barbs[i % barbs.length];
      if (!s || !b) continue;
      let fecha = null, hora = null;
      for (let day = 0; day < 8 && !hora; day++) {
        const f = sumarDias(day);
        if (diaCerrado(f)) continue;
        const libre = (CFG.horas || []).find((h) => !esPasada(f, h) && !ocupado(f, h, b.id) &&
          !citas.some((c) => c.fecha === f && c.hora === h && c.barbero === b.id));
        if (libre) { fecha = f; hora = libre; }
      }
      if (!fecha) continue;
      citas.push({
        id: base + i * 1000, nombre: nombres[i], telefono: `300 100 00${i + 10}`,
        telefonoDigitos: `30010000${i + 10}`,
        servicioId: s.id, servicio: s.nombre, precio: s.precio,
        barbero: b.id, barberoNombre: b.nombre, fecha, hora, nota: "",
        estado: ESTADOS[i % 3], creado: new Date().toISOString()
      });
    }
    guardar(citas); actualizarHoras(); renderAdmin(); renderLookup(); renderStats();
    alert(`Datos de ejemplo cargados (${citas.length} citas).`);
  });

  $("#admin-export").addEventListener("click", () => {
    const citas = cargar();
    if (!citas.length) { alert("No hay citas para exportar."); return; }
    const filas = [["Fecha", "Hora", "Nombre", "Teléfono", "Servicio", "Precio", "Barbero", "Estado", "Nota"]]
      .concat(citas.map((c) => [fechaBonita(c.fecha), horaBonita(c.hora), c.nombre, c.telefono, c.servicio, c.precio, barberoNombre(c.barbero), c.estado || "pendiente", c.nota || ""]));
    const csv = "\uFEFF" + filas.map((f) => f.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    descargar(csv, `citas-${todayISO()}.csv`, "text/csv;charset=utf-8");
  });

  $("#admin-backup").addEventListener("click", () => {
    descargar(JSON.stringify({ citas: cargar(), config: CFG }, null, 2), `respaldo-barberia-${todayISO()}.json`, "application/json");
  });
  $("#admin-restore").addEventListener("click", () => $("#admin-restore-file").click());
  $("#admin-restore-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data.citas) || !data.config) throw new Error("Formato inválido");
        if (!confirm("¿Restaurar citas y configuración del respaldo?")) return;
        guardarConfig(data.config);
        guardar(data.citas);
        renderContenido(); actualizarHoras(); renderAdmin(); renderStats(); openConfigTab();
        alert("Respaldo restaurado.");
      } catch { alert("El archivo no es un respaldo válido."); }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  function descargar(contenido, nombre, tipo) {
    const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    const a = document.createElement("a");
    a.href = url; a.download = nombre; a.click();
    URL.revokeObjectURL(url);
  }

  /* ---------- Estadísticas ---------- */
  function renderStats() {
    const citas = cargar();
    const activas = citas.filter((c) => c.estado !== "cancelada");
    const hoy = activas.filter((c) => c.fecha === todayISO()).length;
    const ingresos = activas.filter((c) => c.estado === "completada").reduce((a, c) => a + Number(c.precio || 0), 0);
    $("#stats-grid").innerHTML = [
      ["Citas activas", activas.length],
      ["Citas hoy", hoy],
      ["Completadas", activas.filter((c) => c.estado === "completada").length],
      ["Ingresos completados", money(ingresos)]
    ].map(([label, val]) => `<div class="stat-card"><small>${label}</small><strong>${val}</strong></div>`).join("");
    barras("#stats-servicios", activas, (c) => c.servicio);
    barras("#stats-barberos", activas, (c) => barberoNombre(c.barbero));
  }
  function barras(sel, citas, clave) {
    const conteo = {};
    citas.forEach((c) => { const k = clave(c) || "Sin dato"; conteo[k] = (conteo[k] || 0) + 1; });
    const entries = Object.entries(conteo).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...entries.map((e) => e[1]));
    $(sel).innerHTML = entries.length ? entries.map(([k, v]) =>
      `<div class="bar-item"><small><span>${esc(k)}</span><span>${v}</span></small>
       <div class="bar-track"><div class="bar-fill" style="width:${Math.round(v / max * 100)}%"></div></div></div>`).join("")
      : `<p class="empty">Sin datos todavía.</p>`;
  }

  /* ---------- Editor de configuración ---------- */
  const BASIC_FIELDS = [
    ["negocio", "Nombre de la barbería"], ["eslogan", "Eslogan"],
    ["telefono", "Teléfono visible"], ["whatsapp", "WhatsApp (573000000000)"],
    ["ciudad", "Ciudad, Departamento"], ["direccion", "Dirección del local"],
    ["horario", "Horario"], ["claveAdmin", "Clave del panel Admin"]
  ];

  function openConfigTab() { draft = clone(CFG); renderConfigForm(); }

  function renderConfigForm() {
    if (!draft) draft = clone(CFG);
    $("#config-basic").innerHTML = BASIC_FIELDS.map(([key, label]) => `
      <div class="field"><label for="cfg-${key}">${label}</label>
        <input id="cfg-${key}" data-key="${key}" value="${esc(draft[key] || "")}"></div>`).join("");
    $("#config-horas").value = (draft.horas || []).join(", ");
    $("#config-dias").innerHTML = DIAS.map((d, i) => `
      <label><input type="checkbox" value="${i}" ${(draft.diasCerrados || []).includes(i) ? "checked" : ""}> ${d}</label>`).join("");

    $("#config-servicios").innerHTML = (draft.servicios || []).map((s, i) => `
      <div class="config-row" data-i="${i}">
        <div class="field"><label>Nombre</label><input data-f="nombre" value="${esc(s.nombre)}"></div>
        <div class="field"><label>Categoría</label><input data-f="categoria" value="${esc(s.categoria)}"></div>
        <div class="field"><label>Precio</label><input data-f="precio" type="number" min="0" value="${esc(s.precio)}"></div>
        <div class="field"><label>Min</label><input data-f="duracion" type="number" min="5" value="${esc(s.duracion)}"></div>
        <button type="button" class="del" data-del-servicio="${i}">✕</button>
        <div class="field" style="grid-column:1 / -1"><label>Descripción</label><input data-f="descripcion" value="${esc(s.descripcion)}"></div>
        <input type="hidden" data-f="id" value="${esc(s.id)}">
      </div>`).join("");

    $("#config-barberos").innerHTML = (draft.barberos || []).map((b, i) => `
      <div class="config-row barber-row" data-i="${i}">
        <div class="field"><label>Nombre</label><input data-f="nombre" value="${esc(b.nombre)}"></div>
        <div class="field"><label>Especialidad</label><input data-f="especialidad" value="${esc(b.especialidad)}"></div>
        <div class="field"><label>Iniciales</label><input data-f="iniciales" value="${esc(b.iniciales)}"></div>
        <button type="button" class="del" data-del-barbero="${i}">✕</button>
        <input type="hidden" data-f="id" value="${esc(b.id)}">
      </div>`).join("");
    $("#config-msg").textContent = "";
  }

  function syncDraft() {
    if (!draft) return;
    document.querySelectorAll("#config-basic [data-key]").forEach((el) => { draft[el.dataset.key] = el.value.trim(); });
    draft.diasCerrados = [...document.querySelectorAll("#config-dias input:checked")].map((i) => Number(i.value));
    draft.horas = $("#config-horas").value.split(",").map((s) => s.trim()).filter(Boolean);
    draft.servicios = [...document.querySelectorAll("#config-servicios .config-row")].map((row) => ({
      id: row.querySelector('[data-f="id"]').value.trim() || ("srv" + Math.random().toString(36).slice(2, 7)),
      nombre: row.querySelector('[data-f="nombre"]').value.trim(),
      categoria: row.querySelector('[data-f="categoria"]').value.trim() || "Servicio",
      precio: Number(row.querySelector('[data-f="precio"]').value) || 0,
      duracion: Number(row.querySelector('[data-f="duracion"]').value) || 30,
      descripcion: row.querySelector('[data-f="descripcion"]').value.trim()
    }));
    draft.barberos = [...document.querySelectorAll("#config-barberos .config-row")].map((row) => ({
      id: row.querySelector('[data-f="id"]').value.trim() || ("bar" + Math.random().toString(36).slice(2, 7)),
      nombre: row.querySelector('[data-f="nombre"]').value.trim(),
      especialidad: row.querySelector('[data-f="especialidad"]').value.trim(),
      iniciales: row.querySelector('[data-f="iniciales"]').value.trim()
    }));
  }

  $("#config-servicios").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-servicio]");
    if (!btn) return;
    syncDraft(); draft.servicios.splice(Number(btn.dataset.delServicio), 1); renderConfigForm();
  });
  $("#config-barberos").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-barbero]");
    if (!btn) return;
    syncDraft(); draft.barberos.splice(Number(btn.dataset.delBarbero), 1); renderConfigForm();
  });
  $("#add-servicio").addEventListener("click", () => {
    syncDraft();
    draft.servicios.push({ id: "srv" + Math.random().toString(36).slice(2, 7), nombre: "Nuevo servicio", categoria: "Servicio", precio: 15000, duracion: 30, descripcion: "" });
    renderConfigForm();
  });
  $("#add-barbero").addEventListener("click", () => {
    syncDraft();
    draft.barberos.push({ id: "bar" + Math.random().toString(36).slice(2, 7), nombre: "Nuevo barbero", especialidad: "", iniciales: "NB" });
    renderConfigForm();
  });

  $("#config-save").addEventListener("click", () => {
    syncDraft();
    const msg = $("#config-msg");
    msg.className = "form-msg";
    if (!draft.negocio || !draft.claveAdmin) { msg.textContent = "Completa el nombre y la clave de administrador."; return; }
    if (digits(draft.whatsapp).length < 8) { msg.textContent = "Ingresa un WhatsApp válido (código país + número)."; return; }
    if (!draft.servicios.length || !draft.barberos.length || !draft.horas.length) { msg.textContent = "Debe haber al menos un servicio, un barbero y un horario."; return; }
    guardarConfig(draft);
    renderContenido(); actualizarHoras(); renderAdmin(); renderStats();
    openConfigTab();
    msg.classList.add("ok");
    msg.textContent = "Configuración guardada. La página ya se actualizó.";
  });

  $("#config-reset").addEventListener("click", () => {
    if (!confirm("¿Restablecer la plantilla original config.js? Se perderán los cambios guardados en este navegador.")) return;
    localStorage.removeItem(CONFIG_KEY);
    CFG = cargarConfig();
    renderContenido(); actualizarHoras(); renderAdmin(); renderStats();
    openConfigTab();
    $("#config-msg").className = "form-msg ok";
    $("#config-msg").textContent = "Plantilla restablecida.";
  });

  /* ---------- Inicio ---------- */
  renderContenido();
  renderAdmin();
})();
