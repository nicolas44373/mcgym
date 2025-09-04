// app/components/ClientesPanel.tsx
'use client'

import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Cliente, NuevoCliente, formatearFecha } from './utils';

interface ClientesPanelProps {
  clientes: Cliente[];
  loading: boolean;
  onClienteRegistrado: () => void;
}

const ClientesPanel: React.FC<ClientesPanelProps> = ({ 
  clientes, 
  loading, 
  onClienteRegistrado 
}) => {
  const [nuevoCliente, setNuevoCliente] = useState<NuevoCliente>({
    nombre: '', 
    apellido: '', 
    dni: '', 
    fecha_nacimiento: '', 
    telefono: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const registrarCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const { data, error } = await supabase
        .from('clientes')
        .insert([nuevoCliente])
        .select()
        .single();

      if (error) {
        alert('Error: ' + error.message);
      } else {
        setNuevoCliente({ 
          nombre: '', 
          apellido: '', 
          dni: '', 
          fecha_nacimiento: '', 
          telefono: '' 
        });
        onClienteRegistrado();
        alert('Cliente registrado exitosamente');
      }
    } catch (error) {
      console.error('Error registrando cliente:', error);
      alert('Error al registrar cliente');
    }
    
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      {/* Formulario de registro */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">Registrar Cliente</h2>
        <form onSubmit={registrarCliente} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Nombre"
            value={nuevoCliente.nombre}
            onChange={(e) => setNuevoCliente({...nuevoCliente, nombre: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            disabled={submitting}
          />
          <input
            type="text"
            placeholder="Apellido"
            value={nuevoCliente.apellido}
            onChange={(e) => setNuevoCliente({...nuevoCliente, apellido: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            disabled={submitting}
          />
          <input
            type="text"
            placeholder="DNI"
            value={nuevoCliente.dni}
            onChange={(e) => setNuevoCliente({...nuevoCliente, dni: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            disabled={submitting}
          />
          <input
            type="date"
            value={nuevoCliente.fecha_nacimiento}
            onChange={(e) => setNuevoCliente({...nuevoCliente, fecha_nacimiento: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            disabled={submitting}
          />
          <input
            type="text"
            placeholder="Teléfono"
            value={nuevoCliente.telefono}
            onChange={(e) => setNuevoCliente({...nuevoCliente, telefono: e.target.value})}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={submitting}
          />
          <button 
            type="submit" 
            disabled={submitting || loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Registrando...' : 'Registrar Cliente'}
          </button>
        </form>
      </div>

      {/* Lista de clientes */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">
          Lista de Clientes ({clientes.length})
        </h2>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando clientes...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-2 sm:px-4 py-2 text-left">Nombre</th>
                  <th className="px-2 sm:px-4 py-2 text-left">DNI</th>
                  <th className="px-2 sm:px-4 py-2 text-left hidden sm:table-cell">Teléfono</th>
                  <th className="px-2 sm:px-4 py-2 text-left hidden md:table-cell">Fecha Nac.</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map(cliente => (
                  <tr key={cliente.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="px-2 sm:px-4 py-2">
                      {cliente.nombre} {cliente.apellido}
                    </td>
                    <td className="px-2 sm:px-4 py-2">{cliente.dni}</td>
                    <td className="px-2 sm:px-4 py-2 hidden sm:table-cell">
                      {cliente.telefono || '-'}
                    </td>
                    <td className="px-2 sm:px-4 py-2 hidden md:table-cell">
                      {formatearFecha(cliente.fecha_nacimiento)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {clientes.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No hay clientes registrados aún
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientesPanel;