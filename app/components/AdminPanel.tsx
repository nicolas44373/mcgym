// app/components/AdminPanel.tsx
'use client'

import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  Cliente, 
  Membresia, 
  Configuracion,
  formatearMonto,
  obtenerVencimientosProximos
} from './utils';

interface AdminPanelProps {
  clientes: Cliente[];
  membresias: Membresia[];
  configuracion: Configuracion;
  loading: boolean;
  onConfiguracionActualizada: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  clientes, 
  membresias, 
  configuracion, 
  loading, 
  onConfiguracionActualizada 
}) => {
  const [nuevoPrecio, setNuevoPrecio] = useState<string>('');
  const [actualizandoPrecio, setActualizandoPrecio] = useState(false);

  const actualizarPrecio = async () => {
    if (!nuevoPrecio || parseFloat(nuevoPrecio) <= 0) {
      alert('Por favor ingrese un precio válido');
      return;
    }

    setActualizandoPrecio(true);
    
    try {
      const { error } = await supabase
        .from('configuracion')
        .update({ precio_mensual: parseFloat(nuevoPrecio) })
        .eq('id', configuracion.id);

      if (error) throw error;

      setNuevoPrecio('');
      onConfiguracionActualizada();
      alert('Precio actualizado exitosamente');

    } catch (error: any) {
      console.error('Error actualizando precio:', error);
      alert('Error: ' + error.message);
    }
    
    setActualizandoPrecio(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      actualizarPrecio();
    }
  };

  // Cálculos estadísticos
  const membresíasActivas = membresias.filter(m => 
    m.activa && new Date(m.fecha_vencimiento) >= new Date()
  );
  const vencimientosProximos = obtenerVencimientosProximos(membresias, 15);
  const membresíasVencidas = membresias.filter(m => 
    m.activa && new Date(m.fecha_vencimiento) < new Date()
  );

  // Ingresos del mes actual
  const fechaActual = new Date();
  const inicioMes = new Date(fechaActual.getFullYear(), fechaActual.getMonth(), 1);
  const membresíasDelMes = membresias.filter(m => 
    new Date(m.fecha_inicio) >= inicioMes
  );
  const ingresosMensuales = membresíasDelMes.reduce((total, m) => total + m.precio, 0);

  return (
    <div className="space-y-6">
      {/* Configuración de precios */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">Configuración de Precios</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Precio Mensual Actual: 
              <span className="text-lg font-bold text-green-600 ml-2">
                {formatearMonto(configuracion.precio_mensual)}
              </span>
            </label>
            
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <input
                type="number"
                placeholder="Nuevo precio mensual"
                value={nuevoPrecio}
                onChange={(e) => setNuevoPrecio(e.target.value)}
                onKeyPress={handleKeyPress}
                className="border rounded px-3 py-2 flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                step="0.01"
                disabled={actualizandoPrecio}
              />
              <button
                onClick={actualizarPrecio}
                disabled={actualizandoPrecio || !nuevoPrecio}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {actualizandoPrecio ? 'Actualizando...' : 'Actualizar'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-blue-800 text-sm">Total Clientes</h3>
          <p className="text-2xl font-bold text-blue-600">{clientes.length}</p>
          <p className="text-xs text-blue-500 mt-1">Registrados en el sistema</p>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <h3 className="font-semibold text-green-800 text-sm">Membresías Activas</h3>
          <p className="text-2xl font-bold text-green-600">{membresíasActivas.length}</p>
          <p className="text-xs text-green-500 mt-1">Al día con los pagos</p>
        </div>
        
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <h3 className="font-semibold text-red-800 text-sm">Próximos Vencimientos</h3>
          <p className="text-2xl font-bold text-red-600">{vencimientosProximos.length}</p>
          <p className="text-xs text-red-500 mt-1">En los próximos 15 días</p>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <h3 className="font-semibold text-orange-800 text-sm">Membresías Vencidas</h3>
          <p className="text-2xl font-bold text-orange-600">{membresíasVencidas.length}</p>
          <p className="text-xs text-orange-500 mt-1">Requieren renovación</p>
        </div>
      </div>

      {/* Estadísticas financieras */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Resumen Financiero</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Ingresos del Mes Actual</h4>
            <p className="text-2xl font-bold text-green-600">
              {formatearMonto(ingresosMensuales)}
            </p>
            <p className="text-sm text-gray-500">
              De {membresíasDelMes.length} membresías vendidas
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Ingreso Mensual Proyectado</h4>
            <p className="text-2xl font-bold text-blue-600">
              {formatearMonto(membresíasActivas.length * configuracion.precio_mensual)}
            </p>
            <p className="text-sm text-gray-500">
              Basado en membresías activas
            </p>
          </div>
        </div>
      </div>

      {/* Información del sistema */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Información del Sistema</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Estado General</h4>
            <ul className="text-sm space-y-1">
              <li className="flex justify-between">
                <span>Clientes totales:</span>
                <span className="font-medium">{clientes.length}</span>
              </li>
              <li className="flex justify-between">
                <span>Membresías totales:</span>
                <span className="font-medium">{membresias.length}</span>
              </li>
              <li className="flex justify-between">
                <span>Tasa de retención:</span>
                <span className="font-medium">
                  {clientes.length > 0 ? Math.round((membresíasActivas.length / clientes.length) * 100) : 0}%
                </span>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Alertas</h4>
            <div className="space-y-2">
              {vencimientosProximos.length > 0 && (
                <div className="text-sm bg-yellow-50 border border-yellow-200 rounded p-2">
                  <span className="text-yellow-800">
                    ⚠️ {vencimientosProximos.length} membresías próximas a vencer
                  </span>
                </div>
              )}
              
              {membresíasVencidas.length > 0 && (
                <div className="text-sm bg-red-50 border border-red-200 rounded p-2">
                  <span className="text-red-800">
                    🚨 {membresíasVencidas.length} membresías vencidas
                  </span>
                </div>
              )}
              
              {vencimientosProximos.length === 0 && membresíasVencidas.length === 0 && (
                <div className="text-sm bg-green-50 border border-green-200 rounded p-2">
                  <span className="text-green-800">
                    ✅ Todo está al día
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;