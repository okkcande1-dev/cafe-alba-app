import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { supabase } from './supabase';
import { TarjetaBistro } from './TarjetaBistro';
import { ReproductorCafe } from './ReproductorCafe';
import type {
  ConfiguracionTabla,
  RegistroGenerico,
  ReporteConsumoInsumo,
  ReporteIngresoServicio,
  ReporteRendimientoBarista,
  ResultadoTransaccionCafe,
} from './types';

const TABLAS_CRUD: ConfiguracionTabla[] = [
  {
    id: 'clientes_cafe',
    titulo: 'Clientes',
    subtitulo: 'Registro de clientes frecuentes, casuales y cuentas corporativas',
    campos: [
      { nombre: 'nombre_completo', etiqueta: 'Nombre Completo', tipo: 'text', requerido: true, maxLength: 120 },
      { nombre: 'ci_nit', etiqueta: 'CI / NIT', tipo: 'text', requerido: true, maxLength: 30 },
      { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'text', requerido: true, maxLength: 25 },
      { nombre: 'correo', etiqueta: 'Correo Electrónico', tipo: 'text', requerido: true, maxLength: 120 },
      {
        nombre: 'preferencia_cliente',
        etiqueta: 'Perfil de Cliente',
        tipo: 'select',
        requerido: true,
        opciones: [
          { valor: 'CASUAL', texto: 'CASUAL' },
          { valor: 'FRECUENTE', texto: 'FRECUENTE' },
          { valor: 'CORPORATIVO', texto: 'CORPORATIVO' },
        ],
      },
    ],
  },
  {
    id: 'baristas_personal',
    titulo: 'Baristas y Barra',
    subtitulo: 'Baristas, reposteros y cajeros por turno de atención',
    campos: [
      { nombre: 'nombre_completo', etiqueta: 'Nombre del Colaborador', tipo: 'text', requerido: true, maxLength: 100 },
      {
        nombre: 'puesto',
        etiqueta: 'Puesto',
        tipo: 'select',
        requerido: true,
        opciones: [
          { valor: 'BARISTA', texto: 'BARISTA' },
          { valor: 'REPOSTERO', texto: 'REPOSTERO' },
          { valor: 'CAJERO_BARRA', texto: 'CAJERO_BARRA' },
        ],
      },
      {
        nombre: 'turno',
        etiqueta: 'Turno',
        tipo: 'select',
        requerido: true,
        opciones: [
          { valor: 'MANANA', texto: 'MANANA' },
          { valor: 'TARDE', texto: 'TARDE' },
          { valor: 'COMPLETO', texto: 'COMPLETO' },
        ],
      },
      { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'text', requerido: true, maxLength: 25 },
      { nombre: 'activo', etiqueta: 'Disponible', tipo: 'boolean', requerido: true },
    ],
  },
  {
    id: 'categorias_menu',
    titulo: 'Categorías Carta',
    subtitulo: 'Clasificación de bebidas calientes, frías, filtrados y repostería',
    campos: [
      { nombre: 'nombre_categoria', etiqueta: 'Nombre de Categoría', tipo: 'text', requerido: true, maxLength: 80 },
      { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'text', requerido: true, maxLength: 250 },
    ],
  },
  {
    id: 'insumos_cafe',
    titulo: 'Insumos y Stock',
    subtitulo: 'Granos de especialidad, lácteos y repostería con control de inventario',
    campos: [
      { nombre: 'codigo_insumo', etiqueta: 'Código', tipo: 'text', requerido: true, maxLength: 30 },
      { nombre: 'nombre_insumo', etiqueta: 'Nombre del Insumo', tipo: 'text', requerido: true, maxLength: 100 },
      { nombre: 'unidad_medida', etiqueta: 'Unidad (kg, L, ud)', tipo: 'text', requerido: true, maxLength: 25 },
      { nombre: 'stock_total', etiqueta: 'Stock Total', tipo: 'number', requerido: true, min: 0, paso: '1' },
      { nombre: 'stock_disponible', etiqueta: 'Stock Disponible', tipo: 'number', requerido: true, min: 0, paso: '1' },
      { nombre: 'costo_unitario', etiqueta: 'Costo Unitario (Bs)', tipo: 'number', requerido: true, min: 0, paso: '0.01' },
    ],
  },
  {
    id: 'productos_carta',
    titulo: 'Productos de Carta',
    subtitulo: 'Bebidas y combos disponibles en barra con precio y tiempo de preparación',
    campos: [
      {
        nombre: 'categoria_id',
        etiqueta: 'Categoría',
        tipo: 'select',
        requerido: true,
        tablaReferencia: 'categorias_menu',
        campoEtiquetaRef: 'nombre_categoria',
      },
      { nombre: 'nombre_producto', etiqueta: 'Nombre del Producto', tipo: 'text', requerido: true, maxLength: 100 },
      { nombre: 'precio_venta', etiqueta: 'Precio de Venta (Bs)', tipo: 'number', requerido: true, min: 1, paso: '0.01' },
      { nombre: 'tiempo_prep_min', etiqueta: 'Tiempo Prep. (min)', tipo: 'number', requerido: true, min: 1, paso: '1' },
      { nombre: 'disponible', etiqueta: 'En Carta', tipo: 'boolean', requerido: true },
    ],
  },
  {
    id: 'ordenes_pedidos',
    titulo: 'Órdenes y Comandas',
    subtitulo: 'Pedidos en mesa, para llevar o eventos de cafetería',
    campos: [
      {
        nombre: 'cliente_id',
        etiqueta: 'Cliente',
        tipo: 'select',
        requerido: true,
        tablaReferencia: 'clientes_cafe',
        campoEtiquetaRef: 'nombre_completo',
      },
      {
        nombre: 'barista_id',
        etiqueta: 'Barista Asignado',
        tipo: 'select',
        requerido: true,
        tablaReferencia: 'baristas_personal',
        campoEtiquetaRef: 'nombre_completo',
      },
      { nombre: 'codigo_orden', etiqueta: 'Código Orden', tipo: 'text', requerido: true, maxLength: 30 },
      {
        nombre: 'tipo_servicio',
        etiqueta: 'Tipo de Servicio',
        tipo: 'select',
        requerido: true,
        opciones: [
          { valor: 'MESA', texto: 'MESA' },
          { valor: 'PARA_LLEVAR', texto: 'PARA_LLEVAR' },
          { valor: 'EVENTO_CAFETERIA', texto: 'EVENTO_CAFETERIA' },
        ],
      },
      { nombre: 'fecha_orden', etiqueta: 'Fecha', tipo: 'date', requerido: true },
      { nombre: 'total_orden', etiqueta: 'Total Orden (Bs)', tipo: 'number', requerido: true, min: 1, paso: '0.01' },
      { nombre: 'saldo_pendiente', etiqueta: 'Saldo Pendiente (Bs)', tipo: 'number', requerido: true, min: 0, paso: '0.01' },
      {
        nombre: 'estado_orden',
        etiqueta: 'Estado',
        tipo: 'select',
        requerido: true,
        opciones: [
          { valor: 'ABIERTA', texto: 'ABIERTA' },
          { valor: 'CONFIRMADA_ANTICIPO', texto: 'CONFIRMADA_ANTICIPO' },
          { valor: 'PAGADA_TOTAL', texto: 'PAGADA_TOTAL' },
          { valor: 'ENTREGADA', texto: 'ENTREGADA' },
          { valor: 'CANCELADA', texto: 'CANCELADA' },
        ],
      },
    ],
  },
  {
    id: 'detalle_orden_insumos',
    titulo: 'Insumos por Orden',
    subtitulo: 'Detalle de insumos requeridos en cada comanda para control de stock',
    campos: [
      {
        nombre: 'orden_id',
        etiqueta: 'Orden',
        tipo: 'select',
        requerido: true,
        tablaReferencia: 'ordenes_pedidos',
        campoEtiquetaRef: 'codigo_orden',
      },
      {
        nombre: 'insumo_id',
        etiqueta: 'Insumo',
        tipo: 'select',
        requerido: true,
        tablaReferencia: 'insumos_cafe',
        campoEtiquetaRef: 'nombre_insumo',
      },
      { nombre: 'cantidad_consumida', etiqueta: 'Cantidad', tipo: 'number', requerido: true, min: 1, paso: '1' },
      { nombre: 'subtotal_insumo', etiqueta: 'Subtotal (Bs)', tipo: 'number', requerido: true, min: 0, paso: '0.01' },
    ],
  },
  {
    id: 'mantenimientos_barra',
    titulo: 'Mantenimiento Barra',
    subtitulo: 'Limpieza de grupos de espresso, calibración de molinos y refrigeración',
    campos: [
      { nombre: 'insumo_o_equipo', etiqueta: 'Máquina / Equipo', tipo: 'text', requerido: true, maxLength: 120 },
      { nombre: 'fecha_mantenimiento', etiqueta: 'Fecha', tipo: 'date', requerido: true },
      { nombre: 'descripcion_servicio', etiqueta: 'Trabajo Realizado', tipo: 'text', requerido: true, maxLength: 250 },
      { nombre: 'costo_servicio', etiqueta: 'Costo (Bs)', tipo: 'number', requerido: true, min: 0, paso: '0.01' },
      {
        nombre: 'estado_mantenimiento',
        etiqueta: 'Estado',
        tipo: 'select',
        requerido: true,
        opciones: [
          { valor: 'PROGRAMADO', texto: 'PROGRAMADO' },
          { valor: 'FINALIZADO', texto: 'FINALIZADO' },
        ],
      },
    ],
  },
];

export function App() {
  const [vistaActiva, setVistaActiva] = useState<string>('pagos_caja_cafe');
  const refFormulario = useRef<HTMLDivElement | null>(null);

  const [conteosResumen, setConteosResumen] = useState<{
    ordenes: number;
    productos: number;
    insumos: number;
  }>({ ordenes: 0, productos: 0, insumos: 0 });

  const [registros, setRegistros] = useState<RegistroGenerico[]>([]);
  const [catalogosFk, setCatalogosFk] = useState<Record<string, RegistroGenerico[]>>({});
  const [formValores, setFormValores] = useState<Record<string, string>>({});
  const [idEditando, setIdEditando] = useState<number | null>(null);
  const [cargando, setCargando] = useState<boolean>(false);
  const [enviando, setEnviando] = useState<boolean>(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  // Caja transaccional
  const [ordenesDisponibles, setOrdenesDisponibles] = useState<RegistroGenerico[]>([]);
  const [pagosHistorico, setPagosHistorico] = useState<RegistroGenerico[]>([]);
  const [txOrdenId, setTxOrdenId] = useState<string>('');
  const [txConcepto, setTxConcepto] = useState<string>('');
  const [txTipoPago, setTxTipoPago] = useState<string>('ANTICIPO');
  const [txMetodoPago, setTxMetodoPago] = useState<string>('QR');
  const [txMonto, setTxMonto] = useState<string>('');
  const [pagoEditandoId, setPagoEditandoId] = useState<number | null>(null);

  // Reportes
  const [repServicios, setRepServicios] = useState<ReporteIngresoServicio[]>([]);
  const [repBaristas, setRepBaristas] = useState<ReporteRendimientoBarista[]>([]);
  const [repInsumos, setRepInsumos] = useState<ReporteConsumoInsumo[]>([]);

  const tablaActual = TABLAS_CRUD.find((t) => t.id === vistaActiva);

  function valoresIniciales(
    config: ConfiguracionTabla,
    catalogos: Record<string, RegistroGenerico[]>
  ): Record<string, string> {
    const obj: Record<string, string> = {};
    for (const campo of config.campos) {
      if (campo.tipo === 'boolean') {
        obj[campo.nombre] = 'true';
      } else if (campo.opciones && campo.opciones.length > 0) {
        obj[campo.nombre] = campo.opciones[0].valor;
      } else if (campo.tablaReferencia && catalogos[campo.tablaReferencia]?.length > 0) {
        obj[campo.nombre] = String(catalogos[campo.tablaReferencia][0].id);
      } else {
        obj[campo.nombre] = '';
      }
    }
    return obj;
  }

  useEffect(() => {
    let activo = true;
    setMensaje(null);
    setIdEditando(null);
    setPagoEditandoId(null);

    async function cargar() {
      setCargando(true);

      const [rOrd, rProd, rIns] = await Promise.all([
        supabase.from('ordenes_pedidos').select('id', { count: 'exact', head: true }),
        supabase.from('productos_carta').select('id', { count: 'exact', head: true }),
        supabase.from('insumos_cafe').select('id', { count: 'exact', head: true }),
      ]);
      if (activo) {
        setConteosResumen({
          ordenes: rOrd.count ?? 0,
          productos: rProd.count ?? 0,
          insumos: rIns.count ?? 0,
        });
      }

      if (vistaActiva === 'pagos_caja_cafe') {
        const [resOrd, resPagos] = await Promise.all([
          supabase.from('ordenes_pedidos').select('*').order('id', { ascending: true }),
          supabase.from('pagos_caja_cafe').select('*').order('id', { ascending: false }),
        ]);
        if (!activo) return;
        if (resOrd.error) setMensaje({ tipo: 'error', texto: resOrd.error.message });
        const lista = (resOrd.data ?? []) as RegistroGenerico[];
        setOrdenesDisponibles(lista);
        if (lista.length > 0) setTxOrdenId(String(lista[0].id));
        setPagosHistorico((resPagos.data ?? []) as RegistroGenerico[]);
        setCargando(false);
        return;
      }

      if (vistaActiva === 'rep_servicios') {
        const { data, error } = await supabase.from('vw_reporte_ingresos_servicio').select('*');
        if (!activo) return;
        if (error) setMensaje({ tipo: 'error', texto: error.message });
        setRepServicios((data ?? []) as ReporteIngresoServicio[]);
        setCargando(false);
        return;
      }

      if (vistaActiva === 'rep_baristas') {
        const { data, error } = await supabase.from('vw_reporte_rendimiento_baristas').select('*');
        if (!activo) return;
        if (error) setMensaje({ tipo: 'error', texto: error.message });
        setRepBaristas((data ?? []) as ReporteRendimientoBarista[]);
        setCargando(false);
        return;
      }

      if (vistaActiva === 'rep_insumos') {
        const { data, error } = await supabase.from('vw_reporte_consumo_insumos').select('*');
        if (!activo) return;
        if (error) setMensaje({ tipo: 'error', texto: error.message });
        setRepInsumos((data ?? []) as ReporteConsumoInsumo[]);
        setCargando(false);
        return;
      }

      if (tablaActual) {
        const { data, error } = await supabase
          .from(tablaActual.id)
          .select('*')
          .order('id', { ascending: true });

        const refs = Array.from(
          new Set(
            tablaActual.campos
              .map((c) => c.tablaReferencia)
              .filter((t): t is string => Boolean(t))
          )
        );
        const mapRefs: Record<string, RegistroGenerico[]> = {};
        for (const ref of refs) {
          const r = await supabase.from(ref).select('*').order('id', { ascending: true });
          mapRefs[ref] = (r.data ?? []) as RegistroGenerico[];
        }

        if (!activo) return;
        if (error) setMensaje({ tipo: 'error', texto: error.message });
        setCatalogosFk(mapRefs);
        setRegistros((data ?? []) as RegistroGenerico[]);
        setFormValores(valoresIniciales(tablaActual, mapRefs));
        setCargando(false);
      }
    }

    cargar();
    return () => {
      activo = false;
    };
  }, [vistaActiva]);

  function prepararEdicion(fila: RegistroGenerico) {
    if (!tablaActual) return;
    const idFila = Number(fila.id);
    if (Number.isNaN(idFila)) return;

    const cargados: Record<string, string> = {};
    for (const campo of tablaActual.campos) {
      const val = fila[campo.nombre];
      cargados[campo.nombre] = typeof val === 'boolean' ? (val ? 'true' : 'false') : String(val ?? '');
    }
    setIdEditando(idFila);
    setFormValores(cargados);
    setMensaje(null);
    refFormulario.current?.scrollIntoView({ behavior: 'smooth' });
  }

  async function guardarCrud(e: FormEvent) {
    e.preventDefault();
    if (!tablaActual || enviando) return;
    setEnviando(true);
    setMensaje(null);

    const payload: Record<string, string | number | boolean> = {};
    for (const campo of tablaActual.campos) {
      const raw = (formValores[campo.nombre] ?? '').trim();
      if (campo.requerido && !raw) {
        setMensaje({ tipo: 'error', texto: `Completa el campo "${campo.etiqueta}".` });
        setEnviando(false);
        return;
      }
      if (campo.tipo === 'number' || campo.tablaReferencia) {
        const n = Number(raw);
        if (Number.isNaN(n)) {
          setMensaje({ tipo: 'error', texto: `Número no válido en "${campo.etiqueta}".` });
          setEnviando(false);
          return;
        }
        payload[campo.nombre] = n;
      } else if (campo.tipo === 'boolean') {
        payload[campo.nombre] = raw === 'true';
      } else {
        payload[campo.nombre] = raw;
      }
    }

    if (idEditando !== null) {
      const { error } = await supabase.from(tablaActual.id).update(payload).eq('id', idEditando);
      if (error) {
        setMensaje({ tipo: 'error', texto: `Error al editar: ${error.message}` });
        setEnviando(false);
        return;
      }
      setMensaje({ tipo: 'exito', texto: `Registro #${idEditando} actualizado.` });
      setIdEditando(null);
    } else {
      const { error } = await supabase.from(tablaActual.id).insert([payload]);
      if (error) {
        setMensaje({ tipo: 'error', texto: `Error al guardar: ${error.message}` });
        setEnviando(false);
        return;
      }
      setMensaje({ tipo: 'exito', texto: 'Registro guardado en Supabase.' });
    }

    const { data } = await supabase.from(tablaActual.id).select('*').order('id', { ascending: true });
    setRegistros((data ?? []) as RegistroGenerico[]);
    setFormValores(valoresIniciales(tablaActual, catalogosFk));
    setEnviando(false);
  }

  async function eliminarCrud(idFila: number) {
    if (!tablaActual || enviando) return;
    if (!window.confirm(`¿Eliminar registro #${idFila}?`)) return;
    setEnviando(true);
    setMensaje(null);

    const { error } = await supabase.from(tablaActual.id).delete().eq('id', idFila);
    if (error) {
      setMensaje({ tipo: 'error', texto: `No se pudo eliminar: ${error.message}` });
      setEnviando(false);
      return;
    }

    if (idEditando === idFila) {
      setIdEditando(null);
      setFormValores(valoresIniciales(tablaActual, catalogosFk));
    }
    const { data } = await supabase.from(tablaActual.id).select('*').order('id', { ascending: true });
    setRegistros((data ?? []) as RegistroGenerico[]);
    setMensaje({ tipo: 'exito', texto: `Registro #${idFila} eliminado.` });
    setEnviando(false);
  }

  async function ejecutarPagoCafe(e: FormEvent) {
    e.preventDefault();
    if (enviando) return;
    const conceptoTrim = txConcepto.trim();
    if (!conceptoTrim) {
      setMensaje({ tipo: 'error', texto: 'Ingresa un concepto para el cobro.' });
      return;
    }

    setEnviando(true);
    setMensaje(null);

    if (pagoEditandoId !== null) {
      const { error } = await supabase
        .from('pagos_caja_cafe')
        .update({ concepto: conceptoTrim, metodo_pago: txMetodoPago })
        .eq('id', pagoEditandoId);
      if (error) {
        setMensaje({ tipo: 'error', texto: error.message });
        setEnviando(false);
        return;
      }
      setMensaje({ tipo: 'exito', texto: `Cobro #${pagoEditandoId} actualizado.` });
      setPagoEditandoId(null);
      setTxConcepto('');
      setTxMonto('');
      const { data } = await supabase.from('pagos_caja_cafe').select('*').order('id', { ascending: false });
      setPagosHistorico((data ?? []) as RegistroGenerico[]);
      setEnviando(false);
      return;
    }

    const ordenNum = Number(txOrdenId);
    const montoNum = Number(txMonto);
    if (!ordenNum || Number.isNaN(montoNum)) {
      setMensaje({ tipo: 'error', texto: 'Selecciona una orden y un monto válido.' });
      setEnviando(false);
      return;
    }

    const { data, error } = await supabase.rpc('registrar_pago_orden_cafe', {
      p_orden_id: ordenNum,
      p_concepto: conceptoTrim,
      p_tipo_pago: txTipoPago,
      p_metodo_pago: txMetodoPago,
      p_monto: montoNum,
    });

    if (error) {
      setMensaje({ tipo: 'error', texto: `TRANSACCIÓN REVERTIDA (ROLLBACK): ${error.message}` });
      setEnviando(false);
      return;
    }

    const res = data as ResultadoTransaccionCafe;
    setMensaje({
      tipo: 'exito',
      texto: `TRANSACCIÓN CONFIRMADA (COMMIT) — Pago #${res.pago_id} asentado. Saldo restante: Bs ${Number(res.nuevo_saldo).toFixed(2)} (${res.nuevo_estado}).`,
    });
    setTxConcepto('');
    setTxMonto('');

    const [rOrd, rPag] = await Promise.all([
      supabase.from('ordenes_pedidos').select('*').order('id', { ascending: true }),
      supabase.from('pagos_caja_cafe').select('*').order('id', { ascending: false }),
    ]);
    setOrdenesDisponibles((rOrd.data ?? []) as RegistroGenerico[]);
    setPagosHistorico((rPag.data ?? []) as RegistroGenerico[]);
    setEnviando(false);
  }

  return (
    <div className="marco-general">
      <header className="encabezado-cafe">
        <div className="encabezado-top">
          <div>
            <span className="sello-cafe">Tostaduría & Barra de Especialidad</span>
            <h1 className="titulo-cafe">CAFÉ ALBA</h1>
            <p className="subtitulo-cafe">Comandas, inventario de barra, caja transaccional ACID y reportes</p>
          </div>
          <ReproductorCafe />
        </div>

        <nav className="barra-pestanas" aria-label="Secciones del café">
          <button
            type="button"
            className={`pestana caja ${vistaActiva === 'pagos_caja_cafe' ? 'activa' : ''}`}
            onClick={() => setVistaActiva('pagos_caja_cafe')}
          >
            8. Caja y Cobros (ACID)
          </button>

          {TABLAS_CRUD.map((t, i) => (
            <button
              key={t.id}
              type="button"
              className={`pestana ${vistaActiva === t.id ? 'activa' : ''}`}
              onClick={() => setVistaActiva(t.id)}
            >
              {i === 7 ? '9' : i + 1}. {t.titulo}
            </button>
          ))}

          <button
            type="button"
            className={`pestana reporte ${vistaActiva === 'rep_servicios' ? 'activa' : ''}`}
            onClick={() => setVistaActiva('rep_servicios')}
          >
            Rep. 1: Servicios
          </button>
          <button
            type="button"
            className={`pestana reporte ${vistaActiva === 'rep_baristas' ? 'activa' : ''}`}
            onClick={() => setVistaActiva('rep_baristas')}
          >
            Rep. 2: Baristas
          </button>
          <button
            type="button"
            className={`pestana reporte ${vistaActiva === 'rep_insumos' ? 'activa' : ''}`}
            onClick={() => setVistaActiva('rep_insumos')}
          >
            Rep. 3: Insumos
          </button>
        </nav>
      </header>

      <section className="fila-resumen-barra">
        <div className="ficha-resumen">
          <span>Comandas registradas</span>
          <strong>{conteosResumen.ordenes}</strong>
        </div>
        <div className="ficha-resumen">
          <span>Productos en carta</span>
          <strong>{conteosResumen.productos}</strong>
        </div>
        <div className="ficha-resumen">
          <span>Ítems en inventario</span>
          <strong>{conteosResumen.insumos}</strong>
        </div>
      </section>

      <div ref={refFormulario} />

      {vistaActiva === 'pagos_caja_cafe' && (
        <>
          <TarjetaBistro intensidad={2}>
            <h2>
              <span>{pagoEditandoId !== null ? `Editar Cobro #${pagoEditandoId}` : 'Caja de Barra — Cobro Atómico'}</span>
              {pagoEditandoId !== null && <span className="etiqueta-edicion">Editando #{pagoEditandoId}</span>}
            </h2>

            <form onSubmit={ejecutarPagoCafe}>
              <div className="grid-campos">
                <div className="campo">
                  <label htmlFor="ord_sel">Comanda / Orden</label>
                  <select
                    id="ord_sel"
                    value={txOrdenId}
                    onChange={(e) => setTxOrdenId(e.target.value)}
                    disabled={pagoEditandoId !== null}
                    required
                  >
                    {ordenesDisponibles.map((o) => (
                      <option key={String(o.id)} value={String(o.id)}>
                        {o.codigo_orden} (#{o.id}) · {o.tipo_servicio} | Saldo: Bs {Number(o.saldo_pendiente).toFixed(2)} [{o.estado_orden}]
                      </option>
                    ))}
                  </select>
                </div>

                <div className="campo">
                  <label htmlFor="con_inp">Concepto</label>
                  <input
                    id="con_inp"
                    type="text"
                    placeholder="Ej: Anticipo mesa o evento"
                    value={txConcepto}
                    onChange={(e) => setTxConcepto(e.target.value)}
                    maxLength={150}
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="tip_sel">Tipo de Pago</label>
                  <select
                    id="tip_sel"
                    value={txTipoPago}
                    onChange={(e) => setTxTipoPago(e.target.value)}
                    disabled={pagoEditandoId !== null}
                  >
                    <option value="ANTICIPO">ANTICIPO</option>
                    <option value="ABONO">ABONO</option>
                    <option value="LIQUIDACION_ORDEN">LIQUIDACION_ORDEN</option>
                  </select>
                </div>

                <div className="campo">
                  <label htmlFor="met_sel">Método de Pago</label>
                  <select id="met_sel" value={txMetodoPago} onChange={(e) => setTxMetodoPago(e.target.value)}>
                    <option value="QR">QR</option>
                    <option value="EFECTIVO">EFECTIVO</option>
                    <option value="TARJETA">TARJETA</option>
                  </select>
                </div>

                <div className="campo">
                  <label htmlFor="mon_inp">Monto (Bs)</label>
                  <input
                    id="mon_inp"
                    type="number"
                    step="0.01"
                    placeholder="Ej: 40.00"
                    value={txMonto}
                    onChange={(e) => setTxMonto(e.target.value)}
                    disabled={pagoEditandoId !== null}
                    required
                  />
                </div>
              </div>

              <div className="fila-botones">
                <button
                  type="submit"
                  className={`btn-guardar ${pagoEditandoId !== null ? 'editar' : 'cobrar'}`}
                  disabled={enviando}
                >
                  {enviando ? 'Procesando...' : pagoEditandoId !== null ? 'Guardar Cambios' : 'Registrar Cobro Atómico'}
                </button>
                {pagoEditandoId !== null && (
                  <button
                    type="button"
                    className="btn-cancelar"
                    onClick={() => {
                      setPagoEditandoId(null);
                      setTxConcepto('');
                      setTxMonto('');
                    }}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            {mensaje && <div className={`mensaje-estado ${mensaje.tipo}`}>{mensaje.texto}</div>}
          </TarjetaBistro>

          <TarjetaBistro intensidad={1}>
            <h2>Historial de Cobros en Caja (pagos_caja_cafe)</h2>
            {cargando ? (
              <div className="vacio">Cargando movimientos...</div>
            ) : pagosHistorico.length === 0 ? (
              <div className="vacio">Sin cobros registrados todavía.</div>
            ) : (
              <div className="envoltura-tabla">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Orden</th>
                      <th>Concepto</th>
                      <th>Tipo</th>
                      <th>Método</th>
                      <th>Monto (Bs)</th>
                      <th>Estado</th>
                      <th>Fecha</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagosHistorico.map((p) => (
                      <tr key={String(p.id)}>
                        <td>#{p.id}</td>
                        <td>Orden #{p.orden_id}</td>
                        <td>{p.concepto}</td>
                        <td>{p.tipo_pago}</td>
                        <td>{p.metodo_pago}</td>
                        <td>
                          <strong>Bs {Number(p.monto).toFixed(2)}</strong>
                        </td>
                        <td>
                          <span className="sello-dato">{p.estado_pago}</span>
                        </td>
                        <td>{String(p.fecha_pago ?? '').slice(0, 19).replace('T', ' ')}</td>
                        <td>
                          <div className="acciones-fila">
                            <button
                              type="button"
                              className="btn-mini mod"
                              onClick={() => {
                                setPagoEditandoId(Number(p.id));
                                setTxOrdenId(String(p.orden_id));
                                setTxConcepto(String(p.concepto ?? ''));
                                setTxTipoPago(String(p.tipo_pago ?? 'ANTICIPO'));
                                setTxMetodoPago(String(p.metodo_pago ?? 'QR'));
                                setTxMonto(String(p.monto ?? ''));
                                refFormulario.current?.scrollIntoView({ behavior: 'smooth' });
                              }}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              className="btn-mini del"
                              onClick={async () => {
                                if (!window.confirm(`¿Eliminar cobro #${p.id}?`)) return;
                                const { error } = await supabase
                                  .from('pagos_caja_cafe')
                                  .delete()
                                  .eq('id', Number(p.id));
                                if (error) {
                                  setMensaje({ tipo: 'error', texto: error.message });
                                  return;
                                }
                                const { data } = await supabase
                                  .from('pagos_caja_cafe')
                                  .select('*')
                                  .order('id', { ascending: false });
                                setPagosHistorico((data ?? []) as RegistroGenerico[]);
                              }}
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TarjetaBistro>
        </>
      )}

      {tablaActual && (
        <>
          <TarjetaBistro intensidad={2}>
            <h2>
              <span>
                {idEditando !== null
                  ? `Editar #${idEditando} — ${tablaActual.titulo}`
                  : `Nuevo en ${tablaActual.titulo}`}
              </span>
              {idEditando !== null && <span className="etiqueta-edicion">Editando #{idEditando}</span>}
            </h2>
            <p className="subtitulo-cafe" style={{ marginBottom: '16px' }}>
              {tablaActual.subtitulo}
            </p>

            <form onSubmit={guardarCrud}>
              <div className="grid-campos">
                {tablaActual.campos.map((campo) => (
                  <div className="campo" key={campo.nombre}>
                    <label htmlFor={campo.nombre}>{campo.etiqueta}</label>
                    {campo.tipo === 'select' ? (
                      <select
                        id={campo.nombre}
                        value={formValores[campo.nombre] ?? ''}
                        onChange={(e) =>
                          setFormValores((prev) => ({ ...prev, [campo.nombre]: e.target.value }))
                        }
                        required={campo.requerido}
                      >
                        {campo.opciones
                          ? campo.opciones.map((op) => (
                              <option key={op.valor} value={op.valor}>
                                {op.texto}
                              </option>
                            ))
                          : (catalogosFk[campo.tablaReferencia ?? ''] ?? []).map((item) => (
                              <option key={String(item.id)} value={String(item.id)}>
                                #{item.id} · {String(item[campo.campoEtiquetaRef ?? 'id'])}
                              </option>
                            ))}
                      </select>
                    ) : campo.tipo === 'boolean' ? (
                      <select
                        id={campo.nombre}
                        value={formValores[campo.nombre] ?? 'true'}
                        onChange={(e) =>
                          setFormValores((prev) => ({ ...prev, [campo.nombre]: e.target.value }))
                        }
                      >
                        <option value="true">Sí</option>
                        <option value="false">No</option>
                      </select>
                    ) : (
                      <input
                        id={campo.nombre}
                        type={campo.tipo}
                        step={campo.paso}
                        min={campo.min}
                        maxLength={campo.maxLength}
                        value={formValores[campo.nombre] ?? ''}
                        onChange={(e) =>
                          setFormValores((prev) => ({ ...prev, [campo.nombre]: e.target.value }))
                        }
                        required={campo.requerido}
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="fila-botones">
                <button
                  type="submit"
                  className={`btn-guardar ${idEditando !== null ? 'editar' : ''}`}
                  disabled={enviando}
                >
                  {enviando ? 'Guardando...' : idEditando !== null ? 'Actualizar' : 'Guardar'}
                </button>
                {idEditando !== null && (
                  <button
                    type="button"
                    className="btn-cancelar"
                    onClick={() => {
                      setIdEditando(null);
                      setFormValores(valoresIniciales(tablaActual, catalogosFk));
                    }}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            {mensaje && <div className={`mensaje-estado ${mensaje.tipo}`}>{mensaje.texto}</div>}
          </TarjetaBistro>

          <TarjetaBistro intensidad={1}>
            <h2>Registros en {tablaActual.id} ({registros.length})</h2>
            {cargando ? (
              <div className="vacio">Cargando datos...</div>
            ) : registros.length === 0 ? (
              <div className="vacio">No hay registros en esta tabla.</div>
            ) : (
              <div className="envoltura-tabla">
                <table>
                  <thead>
                    <tr>
                      {Object.keys(registros[0]).map((col) => (
                        <th key={col}>{col}</th>
                      ))}
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registros.map((fila, idx) => (
                      <tr key={String(fila.id ?? idx)}>
                        {Object.keys(registros[0]).map((col) => (
                          <td key={col}>
                            {typeof fila[col] === 'boolean'
                              ? fila[col]
                                ? 'Sí'
                                : 'No'
                              : String(fila[col] ?? '-')}
                          </td>
                        ))}
                        <td>
                          <div className="acciones-fila">
                            <button
                              type="button"
                              className="btn-mini mod"
                              onClick={() => prepararEdicion(fila)}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              className="btn-mini del"
                              onClick={() => eliminarCrud(Number(fila.id))}
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TarjetaBistro>
        </>
      )}

      {vistaActiva === 'rep_servicios' && (
        <TarjetaBistro intensidad={1}>
          <h2>Reporte 1: Recaudación por Tipo de Servicio y Método de Pago</h2>
          <div className="envoltura-tabla">
            <table>
              <thead>
                <tr>
                  <th>Servicio</th>
                  <th>Método</th>
                  <th>Órdenes</th>
                  <th>Pagos</th>
                  <th>Promedio</th>
                  <th>Total Recaudado</th>
                </tr>
              </thead>
              <tbody>
                {repServicios.map((r, i) => (
                  <tr key={i}>
                    <td>{r.tipo_servicio}</td>
                    <td>
                      <span className="sello-dato">{r.metodo_pago}</span>
                    </td>
                    <td>{r.ordenes_cobradas}</td>
                    <td>{r.cantidad_pagos}</td>
                    <td>Bs {Number(r.promedio_cobro_bs).toFixed(2)}</td>
                    <td>
                      <strong>Bs {Number(r.total_recaudado_bs).toFixed(2)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TarjetaBistro>
      )}

      {vistaActiva === 'rep_baristas' && (
        <TarjetaBistro intensidad={1}>
          <h2>Reporte 2: Ventas Cobradas por Colaborador de Barra</h2>
          <div className="envoltura-tabla">
            <table>
              <thead>
                <tr>
                  <th>Colaborador</th>
                  <th>Puesto</th>
                  <th>Turno</th>
                  <th>Órdenes</th>
                  <th>Cobrado</th>
                  <th>Saldo Pendiente</th>
                </tr>
              </thead>
              <tbody>
                {repBaristas.map((r, i) => (
                  <tr key={i}>
                    <td>
                      <strong>{r.colaborador}</strong>
                    </td>
                    <td>{r.puesto}</td>
                    <td>{r.turno}</td>
                    <td>{r.ordenes_atendidas}</td>
                    <td>
                      <strong>Bs {Number(r.ventas_cobradas_bs).toFixed(2)}</strong>
                    </td>
                    <td>Bs {Number(r.saldo_pendiente_bs).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TarjetaBistro>
      )}

      {vistaActiva === 'rep_insumos' && (
        <TarjetaBistro intensidad={1}>
          <h2>Reporte 3: Consumo de Insumos y Disponibilidad en Barra</h2>
          <div className="tarjetas-kpi">
            {repInsumos.map((ins) => (
              <TarjetaBistro key={ins.codigo_insumo} intensidad={2}>
                <div className="kpi-etiqueta">{ins.nombre_insumo}</div>
                <div className="kpi-monto">
                  {ins.stock_disponible} {ins.unidad_medida} disp.
                </div>
              </TarjetaBistro>
            ))}
          </div>
          <div className="envoltura-tabla">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Insumo</th>
                  <th>Disponible</th>
                  <th>Consumido</th>
                  <th>Costo Asociado</th>
                </tr>
              </thead>
              <tbody>
                {repInsumos.map((r, i) => (
                  <tr key={i}>
                    <td>{r.codigo_insumo}</td>
                    <td>
                      <strong>{r.nombre_insumo}</strong>
                    </td>
                    <td>
                      {r.stock_disponible} {r.unidad_medida}
                    </td>
                    <td>
                      {r.unidades_consumidas_total} {r.unidad_medida}
                    </td>
                    <td>Bs {Number(r.costo_insumos_bs).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TarjetaBistro>
      )}
    </div>
  );
}

export default App;