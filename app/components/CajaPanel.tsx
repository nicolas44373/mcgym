// app/components/CajaPanel.tsx
'use client'

import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  Cliente, 
  MovimientoCaja, 
  NuevoMovimiento,
  formatearFecha, 
  formatearMonto,
  calcularSaldoCaja
} from './utils';

interface CajaPanelProps {
  clientes: Cliente[];
  movimientos: MovimientoCaja[];
  loading: boolean;
  onMovimientoRegistrado: () => void;
}

const CajaPanel: React.FC<CajaPanelProps> = ({ 
  clientes, 
  movimientos, 
  loading, 
  onMovimientoRegistrado 
}) => {
  const [nuevoMovimiento, setNuevoMovimiento] = useState<NuevoMovimiento>({
    tipo: 'ingreso', 
    concepto: '', 
    monto: '', 
    cliente_id: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const registrarMovimiento = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const movimientoData = {
        tipo: nuevoMovimiento.tipo,
        concepto: nuevoMovimiento.concepto,
        monto: parseFloat(nuevoMovimiento.monto),
        cliente_id: nuevoMovimiento.cliente_id ? parseInt(nuevoMovimiento.cliente_id) : null
      };

      const { error } = await supabase
        .from('movimientos_caja')
        .insert([movimientoData]);

      if (error) throw error;

      setNuevoMovimiento({ tipo: 'ingreso', concepto: '', monto: '', cliente_id: '' });
      onMovimientoRegistrado();
      alert('Movimiento registrado exitosamente');

    } catch (error: any) {
      console.error('Error registrando movimiento:', error);
      alert('Error: ' + error.message);
    }
    
    setSubmitting(false);
  };

  const saldoActual = calcularSaldoCaja(movimientos);

  return (
    <div className="space-y-6">
      {/* Formulario de movimiento */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">Registrar Movimiento</h2>
        <form onSubmit={registrarMovimiento} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <select
            value={nuevoMovimiento.tipo}
            onChange={(e) => setNuevoMovimiento({
              ...nuevoMovimiento, 
              tipo: e.target.value as 'ingreso' | 'egreso'
            })}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={submitting}
          >
            <option value="ingreso">Ingreso</option>
            <option value="egreso">Egreso</option>
          </select>
          
          <input
            type="text"
            placeholder="Concepto"
            value={nuevoMovimiento.concepto}
            onChange={(e) => setNuevoMovimiento({...nuevoMovimiento, concepto: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            disabled={submitting}
          />
          
          <input
            type="number"
            placeholder="Monto"
            value={nuevoMovimiento.monto}
            onChange={(e) => setNuevoMovimiento({...nuevoMovimiento, monto: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            disabled={submitting}
            min="0"
            step="0.01"
          />
          
          <select
            value={nuevoMovimiento.cliente_id}
            onChange={(e) => setNuevoMovimiento({...nuevoMovimiento, cliente_id: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={submitting}
          >
            <option value="">Sin cliente</option>
            {clientes.map(cliente => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nombre} {cliente.apellido}
              </option>
            ))}
          </select>
          
          <button 
            type="submit" 
            disabled={submitting || loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Registrando...' : 'Registrar'}
          </button>
        </form>
      </div>

      {/* Resumen y lista de movimientos */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4">
          <h2 className="text-xl font-bold mb-2 sm:mb-0">Movimientos de Caja</h2>
          <div className="text-lg font-bold">
            Saldo: 
            <span className={`ml-2 ${saldoActual >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatearMonto(saldoActual)}
            </span>
          </div>
        </div>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando movimientos...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-2 sm:px-4 py-2 text-left">Fecha</th>
                  <th className="px-2 sm:px-4 py-2 text-left">Tipo</th>
                  <th className="px-2 sm:px-4 py-2 text-left">Concepto</th>
                  <th className="px-2 sm:px-4 py-2 text-left hidden md:table-cell">Cliente</th>
                  <th className="px-2 sm:px-4 py-2 text-left">Monto</th>
                </tr>
              </thead>
              <tbody>
                {movimientos.map(movimiento => (
                  <tr key={movimiento.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="px-2 sm:px-4 py-2 text-xs sm:text-sm">
                      {formatearFecha(movimiento.fecha)}
                    </td>
                    <td className="px-2 sm:px-4 py-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        movimiento.tipo === 'ingreso' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {movimiento.tipo}
                      </span>
                    </td>
                    <td className="px-2 sm:px-4 py-2 text-xs sm:text-sm">
                      {movimiento.concepto}
                    </td>
                    <td className="px-2 sm:px-4 py-2 hidden md:table-cell text-xs sm:text-sm">
                      {movimiento.clientes?.nombre} {movimiento.clientes?.apellido}
                    </td>
                    <td className={`px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium ${
                      movimiento.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {movimiento.tipo === 'ingreso' ? '+' : '-'}{formatearMonto(movimiento.monto)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {movimientos.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No hay movimientos registrados
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CajaPanel;