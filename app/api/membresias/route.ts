// app/api/membresias/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clienteId = searchParams.get('cliente_id');
    const activa = searchParams.get('activa');
    
    let query = '';
    const params: string[] = [];
    
    if (clienteId) {
      params.push(`cliente_id=${clienteId}`);
    }
    
    if (activa) {
      params.push(`activa=${activa}`);
    }
    
    if (params.length > 0) {
      query = '?' + params.join('&');
    }

    // Aquí debes adaptar según tu base de datos
    
    // Si usas Supabase:
    /*
    let queryBuilder = supabase
      .from('membresias')
      .select(`
        *,
        clientes (
          nombre,
          apellido
        )
      `);
    
    if (clienteId) {
      queryBuilder = queryBuilder.eq('cliente_id', clienteId);
    }
    
    if (activa === 'true') {
      queryBuilder = queryBuilder.eq('activa', true);
    }
    
    const { data, error } = await queryBuilder.order('created_at', { ascending: false });
    
    if (error) throw error;
    return NextResponse.json(data);
    */
    
    // Si usas una API externa:
    const response = await fetch(`${process.env.API_BASE_URL}/membresias${query}`, {
      headers: {
        'Authorization': `Bearer ${process.env.API_TOKEN}` // si necesitas auth
      }
    });
    
    if (!response.ok) {
      throw new Error('Error al consultar las membresías');
    }
    
    const data = await response.json();
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('Error en /api/membresias:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' }, 
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validaciones
    if (!body.cliente_id || !body.meses) {
      return NextResponse.json(
        { error: 'cliente_id y meses son requeridos' },
        { status: 400 }
      );
    }
    
    // Calcular fechas
    const fechaInicio = new Date().toISOString().split('T')[0];
    const fechaVencimiento = new Date();
    fechaVencimiento.setMonth(fechaVencimiento.getMonth() + body.meses);
    
    const membresiaData = {
      cliente_id: body.cliente_id,
      fecha_inicio: fechaInicio,
      fecha_vencimiento: fechaVencimiento.toISOString().split('T')[0],
      precio: body.precio || 0,
      activa: true
    };
    
    // Aquí debes adaptar según tu base de datos
    const response = await fetch(`${process.env.API_BASE_URL}/membresias`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.API_TOKEN}`
      },
      body: JSON.stringify(membresiaData)
    });
    
    if (!response.ok) {
      throw new Error('Error al crear la membresía');
    }
    
    const data = await response.json();
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('Error al crear membresía:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}