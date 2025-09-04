// app/components/MembresiasPanel.tsx
'use client'

import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  Cliente, 
  Membresia, 
  NuevaMembresia, 
  Configuracion,
  formatearFecha, 
  formatearMonto,
  generarFechaInicio,
  generarFechaVencimiento
} from './utils';

interface MembresiasePanelProps {
  clientes: Cliente[];
  membresias: Membresia[];
  configuracion: Configuracion;
  loading: boolean;
  onMembresiaCreada: () => void;
}

const MembresiasPanel: React.FC<MembresiasePanelProps> = ({ 
  clientes, 
  membresias, 
  configuracion, 
  loading, 
  onMembresiaCreada 
}) => {
  const [nuevaMembresia, setNuevaMembresia] = useState<NuevaMembresia>({
    cliente_id: '', 
    meses: 1, 
    precio_personalizado: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const crearMembresia = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const fechaInicio = generarFechaInicio();
      const fechaVencimiento = generarFechaVencimiento(nuevaMembresia.meses);
      const precio = parseFloat(nuevaMembresia.precio_personalizado) || 
                     (configuracion.precio_mensual * nuevaMembresia.meses);

      const { error } = await supabase.from('membresias').insert([{
        cliente_id: parseInt(nuevaMembresia.cliente_id),
        fecha_inicio: fechaInicio,
        fecha_vencimiento: fechaVencimiento,
        precio: precio
      }]);

      if (error) throw error;

      // Registrar ingreso en caja
      const cliente = clientes.find(c => c.id == parseInt(nuevaMembresia.cliente_id));
      await supabase.from('movimientos_caja').insert([{
        tipo: 'ingreso',
        concepto: `Membresía ${nuevaMembresia.meses} mes(es) - ${cliente?.nombre} ${cliente?.apellido}`,
        monto: precio,
        cliente_id: parseInt(nuevaMembresia.cliente_id)
      }]);

      setNuevaMembresia({ cliente_id: '', meses: 1, precio_personalizado: '' });
      onMembresiaCreada();
      alert('Membresía creada exitosamente');

    } catch (error: any) {
      console.error('Error creando membresía:', error);
      alert('Error: ' + error.message);
    }
    
    setSubmitting(false);
  };

  const membresíasActivas = membresias.filter(m => m.activa);

  const calcularPrecioDefault = () => {
    return configuracion.precio_mensual * nuevaMembresia.meses;
  };

  return (
    <div className="space-y-6">
      {/* Formulario de nueva membresía */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">Nueva Membresía</h2>
        <form onSubmit={crearMembresia} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <select
            value={nuevaMembresia.cliente_id}
            onChange={(e) => setNuevaMembresia({...nuevaMembresia, cliente_id: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            required
            disabled={submitting}
          >
            <option value="">Seleccionar Cliente</option>
            {clientes.map(cliente => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nombre} {cliente.apellido} - {cliente.dni}
              </option>
            ))}
          </select>
          
          <select
            value={nuevaMembresia.meses}
            onChange={(e) => setNuevaMembresia({...nuevaMembresia, meses: parseInt(e.target.value)})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={submitting}
          >
            <option value={1}>1 mes</option>
            <option value={3}>3 meses</option>
            <option value={6}>6 meses</option>
            <option value={12}>12 meses</option>
          </select>
          
          <input
            type="number"
            placeholder={`Precio (default: ${formatearMonto(calcularPrecioDefault())})`}
            value={nuevaMembresia.precio_personalizado}
            onChange={(e) => setNuevaMembresia({...nuevaMembresia, precio_personalizado: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            disabled={submitting}
          />
          
          <button 
            type="submit" 
            disabled={submitting || loading}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Creando...' : 'Crear Membresía'}
          </button>
        </form>
      </div>

      {/* Lista de membresías activas */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">
          Membresías Activas ({membresíasActivas.length})
        </h2>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando membresías...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-2 sm:px-4 py-2 text-left">Cliente</th>
                  <th className="px-2 sm:px-4 py-2 text-left hidden sm:table-cell">Inicio</th>
                  <th className="px-2 sm:px-4 py-2 text-left">Vencimiento</th>
                  <th className="px-2 sm:px-4 py-2 text-left">Precio</th>
                  <th className="px-2 sm:px-4 py-2 text-left">Estado</th>
                </tr>
              </thead>
              <tbody>
                {membresíasActivas.map(membresia => {
                  const estaVencida = new Date(membresia.fecha_vencimiento) < new Date();
                  
                  return (
                    <tr key={membresia.id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="px-2 sm:px-4 py-2">
                        {membresia.clientes?.nombre} {membresia.clientes?.apellido}
                      </td>
                      <td className="px-2 sm:px-4 py-2 hidden sm:table-cell">
                        {formatearFecha(membresia.fecha_inicio)}
                      </td>
                      <td className="px-2 sm:px-4 py-2">
                        {formatearFecha(membresia.fecha_vencimiento)}
                      </td>
                      <td className="px-2 sm:px-4 py-2">
                        {formatearMonto(membresia.precio)}
                      </td>
                      <td className="px-2 sm:px-4 py-2">
                        {estaVencida ? 
                          <span className="text-red-600 text-xs sm:text-sm font-medium">
                            Vencida
                          </span> : 
                          <span className="text-green-600 text-xs sm:text-sm font-medium">
                            Activa
                          </span>
                        }
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {membresíasActivas.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No hay membresías activas
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MembresiasPanel;