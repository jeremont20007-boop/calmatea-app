import Link from 'next/link'

export const metadata = {
  title: 'Privacidad — CalmaTEA',
}

const R = ({ children }: { children: string }) => (
  <span className="bg-yellow-100 px-1 font-semibold">{children}</span>
)

export default function PrivacidadPage() {
  return (
    <main className="min-h-screen bg-calm-50 p-6">
      <div className="mx-auto max-w-2xl space-y-6 rounded-3xl border border-calm-100 bg-white p-6 text-sm text-calm-700 shadow-sm">
        <Link href="/" className="font-bold underline text-calm-800">← Volver a CalmaTEA</Link>

        <header className="space-y-2">
          <h1 className="text-2xl font-extrabold text-calm-800">Política de privacidad de CalmaTEA</h1>
          <p>
            Borrador. Vigente desde: 14/12/2026 (pendiente de revisión legal).{' '}
            <R>[REVISAR JERE: fecha definitiva al publicar]</R>
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">1. Quién es responsable</h2>
          <p>
            CalmaTEA es una aplicación web que ofrece el Estudio MyA (Jeremías Montenegro), Neuquén, Argentina.
            Contacto para cualquier tema de datos: soporte@myaestudio.com.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">2. Qué datos tratamos</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Cuenta: email y contraseña. La contraseña la guarda Supabase en forma cifrada; nosotros no la vemos.</li>
            <li>Email de compra: el que usaste al comprar. Lo usamos solo para habilitar tu acceso.</li>
            <li>Perfil del chico: nombre y edad, que carga el adulto responsable.</li>
            <li>Registros de emociones, rutinas y ajustes que carga el adulto sobre el chico.</li>
            <li>La sesión de inicio queda guardada en el navegador del dispositivo para que no tengas que entrar cada vez.</li>
          </ul>
          <p>
            Los sonidos de la app se reproducen en tu dispositivo. No los subimos ni los guardamos en nuestros servidores.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">3. Datos sensibles de un menor</h2>
          <p>
            Los registros de emociones y los datos sobre el chico son datos de salud de un menor. Según la Ley 25.326,
            son datos sensibles. Los tratamos así:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Solo los carga el adulto responsable de la cuenta, y solo sobre el chico a su cargo.</li>
            <li>Solo los usamos para lo que dice la sección 4.</li>
            <li>No los usamos para publicidad, perfiles comerciales ni estadísticas de terceros.</li>
            <li>Cada cuenta ve solo sus propios datos.</li>
          </ul>
          <p>
            <R>[REVISAR JERE: si hace falta consentimiento expreso y por escrito del adulto para datos sensibles de menores (Ley 25.326, art. 7). Hoy el registro dice solo «Al registrarte aceptas nuestros términos de uso y política de privacidad». Revisar si pasa a casilla separada.]</R>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">4. Consentimiento y finalidad</h2>
          <p>Al crear la cuenta, el adulto responsable consiente el tratamiento de estos datos para:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Hacer funcionar la app (guardar y mostrar registros, rutinas y ajustes).</li>
            <li>Verificar que la compra da acceso a la cuenta.</li>
            <li>Atender tus consultas y pedidos sobre tus datos.</li>
          </ol>
          <p>
            No vendemos datos ni los cedemos para publicidad. No compartimos los datos del chico con nadie, salvo los
            proveedores técnicos de la sección 6.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">5. Dónde se guardan</h2>
          <p>
            Los datos se guardan en Supabase, un servicio de base de datos y autenticación de terceros. Los servidores
            pueden estar fuera de Argentina.{' '}
            <R>[REVISAR JERE: indicar la región del proyecto Supabase. Si está fuera de Argentina, definir la base legal de la transferencia internacional (Ley 25.326, art. 12).]</R>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">6. Proveedores</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Supabase: guarda la cuenta y los datos de la app, como proveedor técnico por cuenta nuestra.</li>
            <li>Plataforma de venta (Hotmart o Impultienda): procesa el pago. Nosotros no vemos los datos de tarjeta; recibimos el email y el estado de la compra.</li>
          </ul>
          <p>No hay publicidad ni redes de terceros dentro de la app.</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">7. Tus derechos</h2>
          <p>Como titular podés pedir:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Acceso: saber qué datos tenemos tuyos o del chico a tu cargo.</li>
            <li>Rectificación: corregir datos incorrectos o incompletos.</li>
            <li>Supresión: borrar los datos.</li>
          </ul>
          <p>
            Cómo pedirlos: escribí a soporte@myaestudio.com desde el email de la cuenta (o indicando el email de compra).
            Contá qué pedís y, si es sobre el chico, tu relación con él. Te respondemos por el mismo medio.{' '}
            <R>[REVISAR JERE: plazos de respuesta que se comprometen y forma de verificar identidad.]</R>
          </p>
          <p>
            Autoridad de control: la Agencia de Acceso a la Información Pública (AAIP) controla el cumplimiento de la
            Ley 25.326. Si no te responden o no estás conforme, podés presentar un reclamo ante la AAIP (argentina.gob.ar/aaip).{' '}
            <R>[REVISAR JERE: verificar datos de contacto vigentes.]</R>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">8. Conservación y baja de la cuenta</h2>
          <p>
            Guardamos los datos mientras la cuenta esté activa. Podés dar de baja la cuenta escribiendo a
            soporte@myaestudio.com. Al confirmarla, borramos tu cuenta y los datos del chico.{' '}
            <R>[REVISAR JERE: plazo real de borrado y si existen copias de seguridad de Supabase que se conservan por un tiempo.]</R>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">9. Seguridad</h2>
          <p>
            Usamos conexión cifrada y reglas de acceso por cuenta, para que cada familia vea solo lo suyo. Ningún
            sistema es 100% seguro: si detectamos una filtración que afecte tus datos, te avisamos.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">10. Cambios en esta política</h2>
          <p>
            Si cambiamos algo que afecte cómo tratamos tus datos, lo avisamos dentro de la app y actualizamos la
            fecha de vigencia de arriba.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-calm-800">11. Aviso</h2>
          <p>
            CalmaTEA es una herramienta de apoyo. No es un dispositivo médico ni reemplaza la consulta con
            profesionales. En una emergencia, llamá al 107 o al 911.
          </p>
        </section>
      </div>
    </main>
  )
}
