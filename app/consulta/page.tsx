// app/consulta/page.tsx
'use client'

import React, { useState } from 'react';
import { Cliente, Membresia, formatearFecha, calcularDiasRestantes } from '../components/utils';

interface ConsultaResult {
  cliente: Cliente;
  membresia: Membresia | null;
}

const ConsultaMembresia = () => {
  const [dni, setDni] = useState('');
  const [consultaResult, setConsultaResult] = useState<ConsultaResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buscarMembresia = async () => {
    if (!dni.trim()) {
      setError('Por favor ingresa tu DNI');
      return;
    }

    setLoading(true);
    setError(null);
    setConsultaResult(null);

    try {
      // Buscar cliente por DNI
      const clienteResponse = await fetch(`/api/clientes?dni=${dni.trim()}`);
      
      if (!clienteResponse.ok) {
        throw new Error('Error al buscar cliente');
      }

      const clientes = await clienteResponse.json();
      
      if (clientes.length === 0) {
        setError('No se encontró ningún cliente con ese DNI');
        return;
      }

      const cliente = clientes[0];

      // Buscar membresía activa del cliente
      const membresiaResponse = await fetch(`/api/membresias?cliente_id=${cliente.id}&activa=true`);
      
      if (!membresiaResponse.ok) {
        throw new Error('Error al buscar membresía');
      }

      const membresias = await membresiaResponse.json();
      const membresiaActiva = membresias.length > 0 ? membresias[0] : null;

      setConsultaResult({
        cliente,
        membresia: membresiaActiva
      });

    } catch (err) {
      setError('Error al consultar la membresía. Intenta nuevamente.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      buscarMembresia();
    }
  };

  const getEstadoMembresia = (membresia: Membresia) => {
    const diasRestantes = calcularDiasRestantes(membresia.fecha_vencimiento);
    
    if (diasRestantes < 0) {
      return {
        estado: 'Vencida',
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200'
      };
    } else if (diasRestantes <= 3) {
      return {
        estado: 'Por Vencer',
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200'
      };
    } else {
      return {
        estado: 'Activa',
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200'
      };
    }
  };

  const limpiarConsulta = () => {
    setDni('');
    setConsultaResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Consulta tu Membresía
          </h1>
          <p className="text-gray-600">
            Ingresa tu DNI para ver el estado de tu membresía
          </p>
        </div>

        {/* Formulario de consulta */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="dni" className="block text-sm font-medium text-gray-700 mb-2">
                Número de DNI
              </label>
              <input
                type="text"
                id="dni"
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ej: 12345678"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
              />
            </div>
            <div className="flex flex-col justify-end">
              <button
                onClick={buscarMembresia}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Buscando...' : 'Consultar'}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Resultados */}
        {consultaResult && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* Información del cliente */}
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h2 className="text-xl font-semibold text-gray-900">
                {consultaResult.cliente.nombre} {consultaResult.cliente.apellido}
              </h2>
              <p className="text-gray-600">DNI: {consultaResult.cliente.dni}</p>
            </div>

            {/* Estado de la membresía */}
            <div className="p-6">
              {consultaResult.membresia ? (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-medium text-gray-900">
                      Estado de Membresía
                    </h3>
                    {(() => {
                      const estado = getEstadoMembresia(consultaResult.membresia!);
                      return (
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${estado.color} ${estado.bgColor} border ${estado.borderColor}`}>
                          {estado.estado}
                        </span>
                      );
                    })()}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Fecha de inscripción */}
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <div className="flex items-center mb-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <h4 className="font-medium text-gray-900">Fecha de Inscripción</h4>
                      </div>
                      <p className="text-lg font-semibold text-blue-700">
                        {formatearFecha(consultaResult.membresia.fecha_inicio)}
                      </p>
                    </div>

                    {/* Fecha de vencimiento */}
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <div className="flex items-center mb-2">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <h4 className="font-medium text-gray-900">Fecha de Vencimiento</h4>
                      </div>
                      <p className="text-lg font-semibold text-orange-700">
                        {formatearFecha(consultaResult.membresia.fecha_vencimiento)}
                      </p>
                    </div>

                    {/* Días restantes */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center mb-2">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <h4 className="font-medium text-gray-900">Días Restantes</h4>
                      </div>
                      <p className="text-lg font-semibold text-gray-700">
                        {calcularDiasRestantes(consultaResult.membresia.fecha_vencimiento)} días
                      </p>
                    </div>

                    {/* Precio */}
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <div className="flex items-center mb-2">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                          </svg>
                        </div>
                        <h4 className="font-medium text-gray-900">Precio Pagado</h4>
                      </div>
                      <p className="text-lg font-semibold text-green-700">
                        ${consultaResult.membresia.precio.toLocaleString('es-AR')}
                      </p>
                    </div>
                  </div>

                  {/* Mensaje adicional según el estado */}
                  {(() => {
                    const diasRestantes = calcularDiasRestantes(consultaResult.membresia!.fecha_vencimiento);
                    if (diasRestantes < 0) {
                      return (
                        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-red-700 font-medium">
                            ⚠️ Tu membresía ha vencido. Acércate a recepción para renovarla.
                          </p>
                        </div>
                      );
                    } else if (diasRestantes <= 3) {
                      return (
                        <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                          <p className="text-orange-700 font-medium">
                            🔔 Tu membresía vence pronto. Considera renovarla para evitar interrupciones.
                          </p>
                        </div>
                      );
                    } else {
                      return (
                        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                          <p className="text-green-700 font-medium">
                            ✅ Tu membresía está activa. ¡Disfruta de tu entrenamiento!
                          </p>
                        </div>
                      );
                    }
                  })()}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.5-1.003-6-2.709M15 17v5H9v-5m6 0V9a6 6 0 10-12 0v8h12z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Sin Membresía Activa
                  </h3>
                  <p className="text-gray-600 mb-4">
                    No tienes una membresía activa actualmente.
                  </p>
                  <p className="text-sm text-gray-500">
                    Acércate a recepción para adquirir una membresía.
                  </p>
                </div>
              )}
            </div>

            {/* Botón para nueva consulta */}
            <div className="bg-gray-50 px-6 py-4">
              <button
                onClick={limpiarConsulta}
                className="w-full sm:w-auto px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Nueva Consulta
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>¿Problemas con la consulta? Contacta con recepción</p>
        </div>
      </div>
    </div>
  );
};

export default ConsultaMembresia;