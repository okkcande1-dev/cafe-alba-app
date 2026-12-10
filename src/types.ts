export type TipoCampo = 'text' | 'number' | 'date' | 'select' | 'boolean';

export interface OpcionSelect {
  valor: string;
  texto: string;
}

export interface DefinicionCampo {
  nombre: string;
  etiqueta: string;
  tipo: TipoCampo;
  requerido?: boolean;
  paso?: string;
  min?: number;
  maxLength?: number;
  opciones?: OpcionSelect[];
  tablaReferencia?: string;
  campoEtiquetaRef?: string;
}

export interface ConfiguracionTabla {
  id: string;
  titulo: string;
  subtitulo: string;
  campos: DefinicionCampo[];
}

export interface RegistroGenerico {
  id?: number;
  [clave: string]: string | number | boolean | null | undefined;
}

export interface ResultadoTransaccionCafe {
  exito: boolean;
  pago_id: number;
  nuevo_saldo: number;
  nuevo_estado: string;
}

export interface ReporteIngresoServicio {
  tipo_servicio: string;
  metodo_pago: string;
  ordenes_cobradas: number;
  cantidad_pagos: number;
  promedio_cobro_bs: number;
  total_recaudado_bs: number;
}

export interface ReporteRendimientoBarista {
  colaborador: string;
  puesto: string;
  turno: string;
  ordenes_atendidas: number;
  ventas_cobradas_bs: number;
  saldo_pendiente_bs: number;
}

export interface ReporteConsumoInsumo {
  codigo_insumo: string;
  nombre_insumo: string;
  unidad_medida: string;
  stock_disponible: number;
  unidades_consumidas_total: number;
  costo_insumos_bs: number;
}