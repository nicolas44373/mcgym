'use client'

import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Navbar from './Navbar'
import ClientesPanel from './ClientesPanel'
import MembresiasPanel from './MembresiasPanel'
import CajaPanel from './CajaPanel'
import VencimientosPanel from './VencimientosPanel'
import AdminPanel from './AdminPanel'
import { formatearMonto, formatearFecha } from './utils'

const GymDashboard = () => {
  const [activeTab, setActiveTab] = useState('clientes')
  const [clientes, setClientes] = useState([])
  const [membresias, setMembresias] = useState([])
  const [movimientos, setMovimientos] = useState([])
  const [configuracion, setConfiguracion] = useState({ precio_mensual: 15000 })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    setLoading(true)
    try {
      const [clientesRes, membresiasRes, movimientosRes, configRes] = await Promise.all([
        supabase.from('clientes').select('*').order('created_at', { ascending: false }),
        supabase.from('membresias').select(`*, clientes(nombre, apellido)`).order('fecha_vencimiento', { ascending: true }),
        supabase.from('movimientos_caja').select(`*, clientes(nombre, apellido)`).order('created_at', { ascending: false }).limit(20),
        supabase.from('configuracion').select('*').single()
      ])

      if (clientesRes.data) setClientes(clientesRes.data)
      if (membresiasRes.data) setMembresias(membresiasRes.data)
      if (movimientosRes.data) setMovimientos(movimientosRes.data)
      if (configRes.data) setConfiguracion(configRes.data)
    } catch (error) {
      console.error('Error cargando datos:', error)
    }
    setLoading(false)
  }

  const obtenerVencimientosProximos = () => {
    const hoy = new Date()
    const en15Dias = new Date()
    en15Dias.setDate(hoy.getDate() + 15)

    return membresias.filter(m => {
      const vencimiento = new Date(m.fecha_vencimiento)
      return vencimiento <= en15Dias && vencimiento >= hoy && m.activa
    })
  }

  const calcularSaldoCaja = () => {
    return movimientos.reduce((saldo, mov) => {
      return mov.tipo === 'ingreso'
        ? saldo + parseFloat(mov.monto)
        : saldo - parseFloat(mov.monto)
    }, 0)
  }

  if (loading && clientes.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando sistema...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="p-4 sm:p-6">
        {activeTab === 'clientes' && (
          <ClientesPanel
            clientes={clientes}
            setClientes={setClientes}
            cargarDatos={cargarDatos}
            loading={loading}
          />
        )}

        {activeTab === 'membresias' && (
          <MembresiasPanel
            clientes={clientes}
            membresias={membresias}
            configuracion={configuracion}
            cargarDatos={cargarDatos}
            loading={loading}
          />
        )}

        {activeTab === 'caja' && (
          <CajaPanel
            clientes={clientes}
            movimientos={movimientos}
            calcularSaldoCaja={calcularSaldoCaja}
            cargarDatos={cargarDatos}
            loading={loading}
          />
        )}

        {activeTab === 'vencimientos' && (
          <VencimientosPanel
            obtenerVencimientosProximos={obtenerVencimientosProximos}
          />
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            configuracion={configuracion}
            setConfiguracion={setConfiguracion}
            clientes={clientes}
            membresias={membresias}
            obtenerVencimientosProximos={obtenerVencimientosProximos}
          />
        )}
      </div>
    </div>
  )
}

export default GymDashboard
