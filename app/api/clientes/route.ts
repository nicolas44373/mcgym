// app/api/clientes/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dni = searchParams.get('dni');
    
    if (!dni) {
      return NextResponse.json(
        { error: 'DNI es requerido' }, 
        { status: 400 }
      );
    }

    // Aquí debes adaptar según tu base de datos
    // Ejemplo con fetch a tu API existente o consulta directa a DB
    
    // Si usas Supabase:
    /*
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .eq('dni', dni)
      .limit(1);
    
    if (error) throw error;
    return NextResponse.json(data);
    */
    
    // Si usas una API externa:
    const response = await fetch(`${process.env.API_BASE_URL}/clientes?dni=${dni}`, {
      headers: {
        'Authorization': `Bearer ${process.env.API_TOKEN}` // si necesitas auth
      }
    });
    
    if (!response.ok) {
      throw new Error('Error al consultar la base de datos');
    }
    
    const data = await response.json();
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('Error en /api/clientes:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' }, 
      { status: 500 }
    );
  }
}