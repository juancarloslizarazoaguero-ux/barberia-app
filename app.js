/* =====================================================================
   App local de barbería: citas, WhatsApp y panel de administración
   Los datos se guardan en localStorage de este navegador.
   ===================================================================== */
(function () {
  const CFG = window.BARBERIA_CONFIG;
  const STORAGE_KEY = "barberia_citas_v1";
  const ICONS = {
    corte: "✂️", barba: "🪒", combo: "✨",
    infantil: "🧒", cejas: "👁️", completo: "💈"
  };

  const $ = (sel) => document.querySelector(sel);
  const money = (n) => "$" + Number(n).toLocaleString("es-CO");
  const digits = (s) => String(s || "").replace(/\D/g, "");
  const todayISO = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  };
  const fechaBonita = (iso) => {
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };
  const horaBonita = (h) => {
    const [hh, mm] = h.split(":").map(Number);
    const ampm = hh >= 12 ? "p.m." : "a.m.";
    const h12 = hh % 12 || 12;
    return `${h12}:${String(mm).padStart(2, "0")} ${ampm}`;
  };
  const waUrl = (mensaje) =>
    `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(mensaje)}`;

  /* ---------- Datos ---------- */
  const cargar = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
    catch { return []; }
  };
  const guardar = (citas) => localStorage.setItem(STORAGE_KEY, JSON.stringify(citas));

  /* ---------- Inicialización de contenido ---------- */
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

  const waGeneral = waUrl(`Hola ${CFG.negocio}, quisiera información sobre sus servicios.`);
  ["#hero-wa", "#footer-wa", "#float-wa"].forEach((id) => { $(id).href = waGeneral; });

  const servicioPorId = (id) => CFG.servicios.find((s) => s.id === id);

  // Tarjetas de servicios
  $("#services-grid").innerHTML = CFG.servicios.map((s) => `
    <article class="service-card">
      <div class="service-icon" aria-hidden="true">${ICONS[s.id] || "💈"}</div>
      <h3>${s.nombre}</h3>
      <p>${s.descripcion}</p>
      <div class="service-foot">
        <div>
          <div class="service-price">${money(s.precio)}</div>
          <div class="service-time">${s.duracion} min aprox.</div>
        </div>
        <button type="button" class="service-pick" data-servicio="${s.id}">Elegir →</button>
      </div>
    </article>
  `).join("");

  $("#servicio").innerHTML =
    `<option value="">Selecciona un servicio</option>` +
    CFG.servicios.map((s) => `<option value="${s.id}">${s.nombre} — ${money(s.precio)}</option>`).join("");
  $("#barbero").innerHTML = CFG.barberos.map((b) => `<option value="${b}">${b}</option>`).join("");
  $("#hora").innerHTML = `<option value="">Selecciona una hora</option>`;

  const fechaInput = $("#fecha");
  fechaInput.min = todayISO();
  fechaInput.value = todayISO();

  /* ---------- Disponibilidad ---------- */
  function ocupado(fecha, hora, barbero) {
    const citas = cargar();
    if (barbero === "Cualquiera") {
      // Solo se bloquea si todos los barberos están ocupados en ese horario
      return CFG.barberos.slice(1).every((b) =>
        citas.some((c) => c.fecha === fecha && c.hora === hora && c.barbero === b)
      );
    }
    return citas.some((c) => c.fecha === fecha && c.hora === hora && c.barbero === barbero);
  }

  function actualizarHoras() {
    const fecha = fechaInput.value;
    const barbero = $("#barbero").value;
    const sel = $("#hora");
    const previo = sel.value;
    sel.innerHTML = `<option value="">Selecciona una hora</option>`;
    CFG.horas.forEach((h) => {
      const op = document.createElement("option");
      op.value = h;
      op.textContent = horaBonita(h);
      op.disabled = !fecha || ocupado(fecha, h, barbero);
      if (op.disabled) op.textContent += " (ocupado)";
      sel.appendChild(op);
    });
    if (previo && !sel.querySelector(`option[value="${previo}"]`).disabled) sel.value = previo;
  }

  $("#fecha").addEventListener("change", actualizarHoras);
  $("#barbero").addEventListener("change", actualizarHoras);
  actualizarHoras();

  // Elegir servicio desde las tarjetas
  $("#services-grid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-servicio]");
    if (!btn) return;
    $("#servicio").value = btn.dataset.servicio;
    $("#cita").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- Enviar cita ---------- */
  $("#booking-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = $("#form-msg");
    msg.className = "form-msg";
    msg.textContent = "";

    const nombre = $("#cliente").value.trim();
    const telefono = $("#telefono").value.trim();
    const servicio = servicioPorId($("#servicio").value);
    const barbero = $("#barbero").value;
    const fecha = fechaInput.value;
    const hora = $("#hora").value;

    if (!nombre || digits(telefono).length < 7) {
      msg.textContent = "Ingresa tu nombre y un teléfono válido."; return;
    }
    if (!servicio) { msg.textContent = "Selecciona un servicio."; return; }
    if (!fecha || fecha < todayISO()) { msg.textContent = "Selecciona una fecha válida."; return; }
    if (!hora) { msg.textContent = "Selecciona una hora disponible."; return; }
    if (ocupado(fecha, hora, barbero)) {
      msg.textContent = "Ese horario ya fue tomado. Elige otro.";
      actualizarHoras(); return;
    }

    const cita = {
      id: Date.now(),
      nombre, telefono, telefonoDigitos: digits(telefono),
      servicioId: servicio.id, servicio: servicio.nombre, precio: servicio.precio,
      barbero, fecha, hora, creado: new Date().toISOString()
    };
    const citas = cargar();
    citas.push(cita);
    guardar(citas);

    const texto = `Hola ${CFG.negocio}, quiero confirmar mi cita:\n` +
      `• Nombre: ${nombre}\n` +
      `• Teléfono: ${telefono}\n` +
      `• Servicio: ${servicio.nombre} (${money(servicio.precio)})\n` +
      `• Barbero: ${barbero}\n` +
      `• Fecha: ${fechaBonita(fecha)}\n` +
      `• Hora: ${horaBonita(hora)}`;

    window.open(waUrl(texto), "_blank", "noopener");
    msg.classList.add("ok");
    msg.textContent = "¡Cita registrada! Se abrió WhatsApp para que la confirmes.";
    e.target.reset();
    fechaInput.value = todayISO();
    actualizarHoras();
  });

  /* ---------- Consulta de citas por teléfono ---------- */
  function renderLookup() {
    const tel = digits($("#lookup-tel").value);
    const box = $("#lookup-results");
    if (tel.length < 7) { box.innerHTML = `<p class="empty">Ingresa un teléfono para buscar.</p>`; return; }
    const encontradas = cargar().filter((c) => digits(c.telefono) === tel || digits(c.telefono).endsWith(tel));
    if (!encontradas.length) { box.innerHTML = `<p class="empty">No se encontraron citas con ese número.</p>`; return; }
    box.innerHTML = encontradas.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).map((c) => `
      <div class="cita-item">
        <div><strong>${c.servicio} · ${c.barbero}</strong>
          <small>${fechaBonita(c.fecha)} a las ${horaBonita(c.hora)} · ${money(c.precio)}</small></div>
        <div class="cita-right"><span class="badge">Agendada</span>
          <button type="button" class="del" data-cancelar="${c.id}">Cancelar</button></div>
      </div>`).join("");
  }
  $("#lookup-btn").addEventListener("click", renderLookup);
  $("#lookup-tel").addEventListener("keydown", (e) => { if (e.key === "Enter") renderLookup(); });
  $("#lookup-results").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cancelar]");
    if (!btn || !confirm("¿Seguro que deseas cancelar esta cita?")) return;
    guardar(cargar().filter((c) => c.id !== Number(btn.dataset.cancelar)));
    actualizarHoras();
    renderLookup();
  });

  /* ---------- Panel de administración ---------- */
  const modal = $("#admin-modal");
  const abrirAdmin = () => { modal.hidden = false; $("#admin-pass").focus(); };
  const cerrarAdmin = () => { modal.hidden = true; };
  $("#open-admin").addEventListener("click", abrirAdmin);
  document.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", cerrarAdmin));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarAdmin(); });

  function renderAdmin() {
    const filtro = $("#admin-filter").value;
    let citas = cargar().sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    if (filtro) citas = citas.filter((c) => c.fecha === filtro);
    const box = $("#admin-list");
    if (!citas.length) { box.innerHTML = `<p class="empty">No hay citas registradas.</p>`; return; }
    box.innerHTML = citas.map((c) => `
      <div class="admin-row">
        <div>
          <strong>${fechaBonita(c.fecha)} · ${horaBonita(c.hora)}</strong>
          <small>${c.nombre} · ${c.telefono} · ${c.servicio} (${money(c.precio)}) · ${c.barbero}</small>
        </div>
        <button type="button" class="del" data-borrar="${c.id}">Eliminar</button>
      </div>`).join("");
  }

  $("#login-btn").addEventListener("click", () => {
    const msg = $("#login-msg");
    if ($("#admin-pass").value === CFG.claveAdmin) {
      msg.textContent = "";
      $("#admin-login").hidden = true;
      $("#admin-content").hidden = false;
      renderAdmin();
    } else {
      msg.textContent = "Clave incorrecta.";
    }
  });
  $("#admin-pass").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#login-btn").click(); });
  $("#admin-filter").addEventListener("change", renderAdmin);
  $("#admin-clear-filter").addEventListener("click", () => { $("#admin-filter").value = ""; renderAdmin(); });
  $("#admin-list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-borrar]");
    if (!btn) return;
    guardar(cargar().filter((c) => c.id !== Number(btn.dataset.borrar)));
    actualizarHoras();
    renderAdmin();
  });
  $("#admin-delete-all").addEventListener("click", () => {
    if (!confirm("¿Borrar TODAS las citas registradas en este equipo?")) return;
    guardar([]);
    actualizarHoras();
    renderAdmin();
  });
  $("#admin-export").addEventListener("click", () => {
    const citas = cargar();
    if (!citas.length) { alert("No hay citas para exportar."); return; }
    const filas = [["Fecha", "Hora", "Nombre", "Teléfono", "Servicio", "Precio", "Barbero"]]
      .concat(citas.map((c) => [fechaBonita(c.fecha), horaBonita(c.hora), c.nombre, c.telefono, c.servicio, c.precio, c.barbero]));
    const csv = "\uFEFF" + filas.map((f) => f.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `citas-${todayISO()}.csv`; a.click();
    URL.revokeObjectURL(url);
  });
})();
