
// app/layout.js
import './globals.css'

export const metadata = {
  title: 'Sistema Gimnasio',
  description: 'Sistema de gestión para gimnasio con Next.js y Supabase',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="bg-gray-100 min-h-screen">
        {children}
      </body>
    </html>
  )
}