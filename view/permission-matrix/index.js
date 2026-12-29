// @contexto INDICE.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
setTimeout(listo, 8000);
listo();

const L = globalThis.iswcLoader;
const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=65k30m');
await L.cargarDeclarativos();
await L.load(...KIT_TAGS, 'iswc-permission-matrix');
await L.observar();

const { crearMotorNavegador } = await import('@der/navegador').catch(() => ({ crearMotorNavegador: null }));

const ROLES = {
  plural: 'roles',
  singular: 'role',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      name: { type: 'string', length: 80 },
      description: { type: 'string', length: 120 },
    },
  },
};

const PERMISOS = {
  plural: 'permissions',
  singular: 'permission',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      name: { type: 'string', length: 80 },
      family: { type: 'string', length: 60 },
      locked: { type: 'bool' },
    },
  },
};

const ROL_PERMISO = {
  plural: 'role_permission',
  singular: 'role_permission',
  schema: {
    columns: {
      role_id: { type: 'string', pk: true, length: 40 },
      permission_id: { type: 'string', pk: true, length: 40 },
      state: { type: 'string', length: 20 },
    },
  },
};

const AUDITORIA = {
  plural: 'permission_audit',
  singular: 'permission_audit',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      date: { type: 'string', length: 30 },
      actor: { type: 'string', length: 80 },
      role_id: { type: 'string', length: 40 },
      permission_id: { type: 'string', length: 40 },
      previous: { type: 'string', length: 20 },
      state: { type: 'string', length: 20 },
    },
  },
};

const SEMILLA_ROLES = [
  { id: 'admin', name: 'Administrador', description: 'Todo lo puede hacer' },
  { id: 'caja', name: 'Cajero', description: 'Cobra y cierra la caja' },
  { id: 'cocina', name: 'Cocina', description: 'Prepara lo que se pide' },
];

const SEMILLA_PERMISOS = [
  { id: 'ventas', name: 'Ver ventas', family: 'Ventas', locked: false },
  { id: 'anular', name: 'Anular ventas', family: 'Ventas', locked: false },
  { id: 'descuento', name: 'Aplicar descuentos', family: 'Ventas', locked: false },
  { id: 'inventario', name: 'Ver inventario', family: 'Inventario', locked: false },
  { id: 'costo', name: 'Ver costos', family: 'Inventario', locked: true },
  { id: 'config', name: 'Configurar el sistema', family: 'Sistema', locked: false },
];

const SEMILLA_ASIGNACIONES = [
  { role_id: 'admin', permission_id: 'ventas', state: 'granted' },
  { role_id: 'admin', permission_id: 'anular', state: 'granted' },
  { role_id: 'admin', permission_id: 'descuento', state: 'granted' },
  { role_id: 'admin', permission_id: 'inventario', state: 'granted' },
  { role_id: 'admin', permission_id: 'costo', state: 'granted' },
  { role_id: 'admin', permission_id: 'config', state: 'granted' },
  { role_id: 'caja', permission_id: 'ventas', state: 'granted' },
  { role_id: 'caja', permission_id: 'descuento', state: 'granted' },
  { role_id: 'caja', permission_id: 'anular', state: 'denied' },
  { role_id: 'cocina', permission_id: 'inventario', state: 'granted' },
  { role_id: 'cocina', permission_id: 'ventas', state: 'denied' },
];

const matriz = document.createElement('iswc-permission-matrix');
matriz.id = 'matriz';
matriz.setAttribute('editable', '');
matriz.setAttribute('actor', 'Jeff Aporta');
matriz.setAttribute('heading', 'Matriz de roles por permiso');

const soloLectura = document.createElement('iswc-permission-matrix');
soloLectura.id = 'solo-lectura';
soloLectura.setAttribute('heading', 'Matriz de solo lectura (sin `editable`)');

const vacia = document.createElement('iswc-permission-matrix');
vacia.id = 'vacia';
vacia.setAttribute('heading', 'Matriz sin datos');

const log = document.getElementById('log');
const anotar = (texto) => {
  log.textContent = `${texto}\n${log.textContent}`.slice(0, 4000);
};

const auditoriaEl = document.getElementById('auditoria');
const registro = { motor: null, cambios: [], auditoria: [] };

if (!crearMotorNavegador) {
  anotar('el motor de DER no se pudo cargar (sin red hacia el CDN)');
  document.getElementById('c-matriz').appendChild(matriz);
  document.getElementById('c-solo-lectura').appendChild(soloLectura);
  document.getElementById('c-vacia').appendChild(vacia);
} else {
  const motor = crearMotorNavegador({ base: 'iswc-prueba-permission-matrix', entidades: [ROLES, PERMISOS, ROL_PERMISO, AUDITORIA] });
  await motor.abrir();
  registro.motor = motor;
  const sembrar = async (tabla, filas) => {
    const guardadas = await motor.listar(tabla);
    if (guardadas.length) return;
    for (const fila of filas) await motor.insertar(tabla, fila);
  };
  await sembrar('roles', SEMILLA_ROLES);
  await sembrar('permissions', SEMILLA_PERMISOS);
  await sembrar('role_permission', SEMILLA_ASIGNACIONES);

  const rolesDe = async () => (await motor.listar('roles')).map((r) => ({ id: r.id, name: r.name, description: r.description ?? '' }));

  const permisosDe = async () => (await motor.listar('permissions')).map((p) => ({ id: p.id, name: p.name, group: p.family ?? '', locked: !!p.locked }));

  const asignacionesDe = async () => (await motor.listar('role_permission')).map((a) => ({ role_id: a.role_id, permission_id: a.permission_id, state: a.state }));

  const pintar = async () => {
    matriz.setAttribute('roles', JSON.stringify(await rolesDe()));
    matriz.setAttribute('permissions', JSON.stringify(await permisosDe()));
    matriz.setAttribute('assignments', JSON.stringify(await asignacionesDe()));
  };

  const pintarAuditoria = async () => {
    const filas = await motor.listar('permission_audit');
    filas.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    registro.auditoria = filas;
    auditoriaEl.replaceChildren(...filas.map((fila) => {
      const p = document.createElement('p');
      p.textContent = `${fila.date} · ${fila.actor} · ${fila.role_id} / ${fila.permission_id}: ${fila.previous} → ${fila.state}`;
      return p;
    }));
  };

  matriz.addEventListener('iswc-permission-matrix-change', async (evento) => {
    const { role_id, permission_id, state, previous, actor, date } = evento.detail;
    registro.cambios.push(evento.detail);
    const actualizada = await motor.actualizar('role_permission', [role_id, permission_id], { state });
    if (!actualizada) await motor.insertar('role_permission', { role_id, permission_id, state });
    await motor.insertar('permission_audit', {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date,
      actor,
      role_id,
      permission_id,
      previous,
      state,
    });
    anotar(`iswc-permission-matrix-change ${role_id} / ${permission_id}: ${previous} → ${state}`);
    await pintarAuditoria();
    await pintar();
  });

  await pintar();
  soloLectura.setAttribute('roles', JSON.stringify(await rolesDe()));
  soloLectura.setAttribute('permissions', JSON.stringify(await permisosDe()));
  soloLectura.setAttribute('assignments', JSON.stringify(await asignacionesDe()));
  await pintarAuditoria();

  globalThis.pruebaPermissionMatrix = registro;
  document.getElementById('c-matriz').appendChild(matriz);
  document.getElementById('c-solo-lectura').appendChild(soloLectura);
  document.getElementById('c-vacia').appendChild(vacia);
}
