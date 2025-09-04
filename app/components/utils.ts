export const formatearFecha = (fecha: string | Date): string => {
  return new Date(fecha).toLocaleDateString('es-AR');
};

export const formatearMonto = (monto: number): string => {
  return new Intl.NumberFormat('es-AR', { 
    style: 'currency', 
    currency: 'ARS' 
  }).format(monto);
};

export const calcularDiasRestantes = (fechaVencimiento: string): number => {
  const hoy = new Date();
  const vencimiento = new Date(fechaVencimiento);
  
  // Resetear las horas para comparar solo fechas
  hoy.setHours(0, 0, 0, 0);
  vencimiento.setHours(0, 0, 0, 0);
  
  return Math.ceil((vencimiento.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
};

export const obtenerVencimientosProximos = (membresias: any[], dias: number = 15) => {
  if (!membresias || !Array.isArray(membresias)) {
    return [];
  }
  
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  
  const enXDias = new Date(hoy);
  enXDias.setDate(hoy.getDate() + dias);

  return membresias.filter(m => {
    const vencimiento = new Date(m.fecha_vencimiento);
    vencimiento.setHours(0, 0, 0, 0);
    
    return vencimiento <= enXDias && vencimiento >= hoy && m.activa;
  });
};

export const calcularSaldoCaja = (movimientos: any[]): number => {
  if (!movimientos || !Array.isArray(movimientos)) {
    return 0;
  }
  
  return movimientos.reduce((saldo, mov) => {
    return mov.tipo === 'ingreso' 
      ? saldo + parseFloat(mov.monto)
      : saldo - parseFloat(mov.monto);
  }, 0);
};

// Función actualizada para generar fecha de vencimiento exacta (mismo día del mes siguiente)
export const generarFechaVencimiento = (meses: number): string => {
  const fechaInicio = new Date();
  const fechaVencimiento = new Date(fechaInicio);
  
  // Agregar los meses manteniendo el mismo día
  fechaVencimiento.setMonth(fechaVencimiento.getMonth() + meses);
  
  // Si el día no existe en el mes destino (ej: 31 de enero -> 28/29 de febrero)
  // JavaScript automáticamente ajusta la fecha
  if (fechaVencimiento.getDate() !== fechaInicio.getDate()) {
    // Si el día cambió, usar el último día del mes anterior
    fechaVencimiento.setDate(0);
  }
  
  return fechaVencimiento.toISOString().split('T')[0];
};

// Función para generar fecha de vencimiento basada en una fecha de inicio específica
export const generarFechaVencimientoDesde = (fechaInicio: string, meses: number): string => {
  const inicio = new Date(fechaInicio);
  const vencimiento = new Date(inicio);
  
  vencimiento.setMonth(vencimiento.getMonth() + meses);
  
  // Manejar casos donde el día no existe en el mes destino
  if (vencimiento.getDate() !== inicio.getDate()) {
    vencimiento.setDate(0);
  }
  
  return vencimiento.toISOString().split('T')[0];
};

export const generarFechaInicio = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Función para validar si una membresía está activa
export const esMembresiaActiva = (fechaVencimiento: string): boolean => {
  const hoy = new Date();
  const vencimiento = new Date(fechaVencimiento);
  
  hoy.setHours(0, 0, 0, 0);
  vencimiento.setHours(0, 0, 0, 0);
  
  return vencimiento >= hoy;
};

// Tipos TypeScript (sin cambios)
export interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  dni: string;
  fecha_nacimiento: string;
  telefono?: string;
  created_at: string;
  updated_at: string;
}

export interface Membresia {
  id: number;
  cliente_id: number;
  fecha_inicio: string;
  fecha_vencimiento: string;
  precio: number;
  activa: boolean;
  created_at: string;
  clientes?: {
    nombre: string;
    apellido: string;
  };
}

export interface MovimientoCaja {
  id: number;
  tipo: 'ingreso' | 'egreso';
  concepto: string;
  monto: number;
  fecha: string;
  cliente_id?: number;
  created_at: string;
  clientes?: {
    nombre: string;
    apellido: string;
  };
}

export interface Configuracion {
  id: number;
  precio_mensual: number;
  created_at: string;
  updated_at: string;
}

export interface NuevoCliente {
  nombre: string;
  apellido: string;
  dni: string;
  fecha_nacimiento: string;
  telefono: string;
}

export interface NuevoMovimiento {
  tipo: 'ingreso' | 'egreso';
  concepto: string;
  monto: string;
  cliente_id: string;
}

export interface NuevaMembresia {
  cliente_id: string;
  meses: number;
  precio_personalizado: string;
}