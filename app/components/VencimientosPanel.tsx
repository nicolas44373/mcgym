// app/components/VencimientosPanel.tsx
'use client'

import React from 'react';
import { 
  Membresia,
  formatearFecha, 
  formatearMonto,
  calcularDiasRestantes,
  obtenerVencimientosProximos
} from './utils';

interface VencimientosPanelProps {
  membresias: Membresia[];
  loading: boolean;
}

const VencimientosPanel: React.FC<VencimientosPanelProps> = ({ 
  membresias, 
  loading 
}) => {
  // Add null/undefined check before processing
  const vencimientosProximos = React.useMemo(() => {
    if (!membresias || loading) return [];
    return obtenerVencimientosProximos(membresias, 15);
  }, [membresias, loading]);

  const getColorByDays = (dias: number): string => {
    if (dias <= 3) return 'text-red-600 font-bold';
    if (dias <= 7) return 'text-orange-600 font-medium';
    return 'text-green-600';
  };

  const getRowColorByDays = (dias: number): string => {
    if (dias <= 3) return 'bg-red-50 border-red-200';
    if (dias <= 7) return 'bg-orange-50 border-orange-200';
    return 'hover:bg-gray-50';
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4">
        <h2 className="text-xl font-bold mb-2 sm:mb-0">
          Próximos Vencimientos (15 días)
        </h2>
        <div className="text-sm text-gray-600">
          Total: {vencimientosProximos.length} membresías
        </div>
      </div>

      {/* Leyenda de colores */}
      <div className="flex flex-wrap gap-4 mb-4 text-sm">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-red-200 rounded mr-2"></div>
          <span className="text-red-600">≤ 3 días (Urgente)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-orange-200 rounded mr-2"></div>
          <span className="text-orange-600">4-7 días (Próximo)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-200 rounded mr-2"></div>
          <span className="text-green-600">8-15 días (Normal)</span>
        </div>
      </div>
      
      {loading ? (
        <div className="text-center py-8">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando vencimientos...</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-2 sm:px-4 py-2 text-left">Cliente</th>
                <th className="px-2 sm:px-4 py-2 text-left">Fecha Vencimiento</th>
                <th className="px-2 sm:px-4 py-2 text-left">Días Restantes</th>
                <th className="px-2 sm:px-4 py-2 text-left hidden sm:table-cell">Precio Original</th>
                <th className="px-2 sm:px-4 py-2 text-left hidden md:table-cell">Inicio</th>
              </tr>
            </thead>
            <tbody>
              {vencimientosProximos.map(membresia => {
                const diasRestantes = calcularDiasRestantes(membresia.fecha_vencimiento);
                
                return (
                  <tr 
                    key={membresia.id} 
                    className={`border-b transition-colors ${getRowColorByDays(diasRestantes)}`}
                  >
                    <td className="px-2 sm:px-4 py-2">
                      <div className="font-medium">
                        {membresia.clientes?.nombre} {membresia.clientes?.apellido}
                      </div>
                    </td>
                    <td className="px-2 sm:px-4 py-2">
                      {formatearFecha(membresia.fecha_vencimiento)}
                    </td>
                    <td className={`px-2 sm:px-4 py-2 ${getColorByDays(diasRestantes)}`}>
                      {diasRestantes} días
                      {diasRestantes <= 3 && (
                        <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                          ¡URGENTE!
                        </span>
                      )}
                    </td>
                    <td className="px-2 sm:px-4 py-2 hidden sm:table-cell">
                      {formatearMonto(membresia.precio)}
                    </td>
                    <td className="px-2 sm:px-4 py-2 hidden md:table-cell text-sm text-gray-600">
                      {formatearFecha(membresia.fecha_inicio)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {vencimientosProximos.length === 0 && (
            <div className="text-center py-8">
              <div className="text-green-600 text-lg mb-2">✓</div>
              <p className="text-gray-500">No hay membresías próximas a vencer</p>
              <p className="text-sm text-gray-400 mt-1">
                Todas las membresías están al día
              </p>
            </div>
          )}
        </div>
      )}

      {/* Resumen estadístico */}
      {vencimientosProximos.length > 0 && (
        <div className="mt-4 p-4 bg-gray-50 rounded">
          <h3 className="font-semibold mb-2">Resumen:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-red-600 font-medium">
                Urgentes (≤3 días): {vencimientosProximos.filter(m => calcularDiasRestantes(m.fecha_vencimiento) <= 3).length}
              </span>
            </div>
            <div>
              <span className="text-orange-600 font-medium">
                Próximos (4-7 días): {vencimientosProximos.filter(m => {
                  const dias = calcularDiasRestantes(m.fecha_vencimiento);
                  return dias >= 4 && dias <= 7;
                }).length}
              </span>
            </div>
            <div>
              <span className="text-green-600 font-medium">
                Normales (8-15 días): {vencimientosProximos.filter(m => calcularDiasRestantes(m.fecha_vencimiento) >= 8).length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VencimientosPanel;