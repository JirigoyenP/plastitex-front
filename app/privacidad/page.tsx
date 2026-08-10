import type { Metadata } from 'next';
import LegalPage, { Aviso, DatosEmpresa, EMPRESA } from '@/components/layout/LegalPage';

export const metadata: Metadata = {
  title: 'Política de Privacidad',
  description:
    'Qué datos personales recoge Plastitex, para qué los usa y cómo ejercer tus derechos '
    + 'conforme a la Ley 29733 de Protección de Datos Personales del Perú.',
  alternates: { canonical: '/privacidad' },
};

const CORREO = 'info@plastitex.pe';

export default function PrivacidadPage() {
  return (
    <LegalPage
      titulo="Política de Privacidad"
      descripcion="Qué datos recogemos cuando usas tienda.plastitex.pe o nos escribes por WhatsApp, para qué los usamos y cómo puedes controlarlos."
      actualizado="10 de agosto de 2026"
    >
      <section>
        <h2>1. Quiénes somos</h2>
        <p>
          El titular del banco de datos personales es{' '}
          <strong>{EMPRESA.razonSocial}</strong>, fabricante peruano de artículos publicitarios
          y merchandising personalizado. Esta política aplica al sitio{' '}
          <strong>tienda.plastitex.pe</strong> y a la atención que brindamos por WhatsApp y
          correo electrónico.
        </p>
        <DatosEmpresa />
        <p>
          Para cualquier asunto relacionado con tus datos personales puedes escribirnos a{' '}
          <a href={`mailto:${CORREO}`}>{CORREO}</a>.
        </p>
      </section>

      <section>
        <h2>2. Qué datos recogemos</h2>

        <h3>Datos que nos entregas tú</h3>
        <ul>
          <li>
            <strong>Al hacer un pedido:</strong> nombre o razón social, correo electrónico,
            teléfono, dirección de entrega y referencia, y el detalle de lo que compras
            (productos, cantidades, colores, personalización con tu logo).
          </li>
          <li>
            <strong>Al pedir una cotización:</strong> los mismos datos de contacto y las
            características del pedido que quieres cotizar.
          </li>
          <li>
            <strong>Al escribirnos por WhatsApp:</strong> tu número de teléfono, el nombre que
            tengas configurado en WhatsApp y el contenido de la conversación, incluidas las
            imágenes o archivos que envíes.
          </li>
          <li>
            <strong>Al presentar un reclamo o postular a un empleo:</strong> los datos del
            formulario correspondiente.
          </li>
        </ul>

        <h3>Datos que se recogen solos</h3>
        <ul>
          <li>
            <strong>Analítica propia:</strong> registramos qué páginas se visitan y qué
            acciones se realizan en el sitio (ver un producto, añadir al carrito, iniciar un
            pago) para entender qué funciona y qué no.
          </li>
          <li>
            <strong>Google Analytics:</strong> estadísticas agregadas de uso del sitio.
          </li>
          <li>
            <strong>Píxel de Meta y Conversions API:</strong> eventos de navegación y compra
            que compartimos con Meta para medir la efectividad de nuestra publicidad.
          </li>
        </ul>

        <Aviso>
          <p>
            <strong>No almacenamos datos de tarjetas.</strong> Los pagos con tarjeta, Yape o
            Plin se procesan directamente en la pasarela de Mercado Pago. Nosotros solo
            recibimos la confirmación de si el pago fue aprobado o rechazado, y una referencia
            de la operación.
          </p>
        </Aviso>
      </section>

      <section>
        <h2>3. Para qué usamos tus datos</h2>
        <ul>
          <li>Preparar, cobrar, producir y entregar tu pedido.</li>
          <li>Responder tus consultas y cotizaciones, por el canal que uses.</li>
          <li>Enviarte el comprobante y las notificaciones sobre el estado de tu pedido.</li>
          <li>Atender reclamos y cumplir obligaciones legales, tributarias y contables.</li>
          <li>Mejorar el sitio y medir nuestras campañas publicitarias.</li>
        </ul>
        <p>
          No vendemos tus datos personales ni los cedemos a terceros para que te ofrezcan sus
          propios productos.
        </p>
      </section>

      <section>
        <h2>4. Con quién los compartimos</h2>
        <p>
          Solo con proveedores que necesitamos para operar, y únicamente con lo mínimo
          necesario:
        </p>
        <ul>
          <li><strong>Mercado Pago</strong> — procesamiento de pagos.</li>
          <li><strong>Meta (WhatsApp)</strong> — mensajería con clientes.</li>
          <li><strong>Meta (publicidad)</strong> — medición de campañas.</li>
          <li><strong>Google Analytics</strong> — estadísticas de uso.</li>
          <li><strong>Amazon Web Services</strong> — alojamiento del sitio y de las imágenes.</li>
          <li><strong>Empresas de transporte</strong> — solo los datos necesarios para entregar.</li>
          <li>
            <strong>Autoridades</strong> — cuando una norma o una orden judicial lo exija.
          </li>
        </ul>
        <p>
          Algunos de estos proveedores están fuera del Perú, por lo que tus datos pueden ser
          tratados en otros países bajo los contratos y salvaguardas de cada servicio.
        </p>
      </section>

      <section>
        <h2>5. Asistente automático de WhatsApp</h2>
        <p>
          Parte de la atención por WhatsApp puede ser respondida por un asistente automático
          que consulta nuestro catálogo, calcula precios y responde preguntas frecuentes. Ten
          en cuenta que:
        </p>
        <ul>
          <li>El contenido de la conversación queda registrado en nuestros sistemas.</li>
          <li>
            En cualquier momento puedes pedir hablar con una persona, y la conversación pasa a
            un asesor humano.
          </li>
          <li>
            No usamos el contenido de tus conversaciones para entrenar modelos de inteligencia
            artificial.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Cuánto tiempo los guardamos</h2>
        <ul>
          <li>
            <strong>Pedidos y comprobantes:</strong> el plazo que exige la normativa tributaria
            peruana.
          </li>
          <li>
            <strong>Cotizaciones y conversaciones:</strong> mientras sean útiles para atenderte,
            y luego se eliminan o anonimizan.
          </li>
          <li>
            <strong>Datos de analítica:</strong> de forma agregada, sin identificarte
            individualmente.
          </li>
        </ul>
      </section>

      <section>
        <h2>7. Tus derechos</h2>
        <p>
          Conforme a la <strong>Ley 29733, Ley de Protección de Datos Personales</strong>, y su
          reglamento, puedes ejercer en cualquier momento tus derechos de:
        </p>
        <ul>
          <li><strong>Acceso</strong> — saber qué datos tuyos tenemos.</li>
          <li><strong>Rectificación</strong> — corregir datos inexactos o incompletos.</li>
          <li><strong>Cancelación</strong> — pedir que los eliminemos.</li>
          <li><strong>Oposición</strong> — oponerte a un uso concreto.</li>
        </ul>
        <p>
          Escribe a <a href={`mailto:${CORREO}`}>{CORREO}</a> indicando qué derecho quieres
          ejercer. Responderemos dentro de los plazos que fija la ley. Si quieres eliminar tus
          datos, en{' '}
          <a href="/eliminacion-de-datos">eliminación de datos</a> está el procedimiento
          detallado.
        </p>
        <p>
          Si consideras que no atendimos tu solicitud correctamente, puedes acudir a la
          Autoridad Nacional de Protección de Datos Personales del Ministerio de Justicia y
          Derechos Humanos.
        </p>
      </section>

      <section>
        <h2>8. Cookies</h2>
        <p>
          Usamos cookies y almacenamiento local del navegador para mantener tu carrito, recordar
          tus preferencias y medir el uso del sitio. Puedes bloquearlas o borrarlas desde la
          configuración de tu navegador; si lo haces, algunas funciones como el carrito pueden
          dejar de funcionar correctamente.
        </p>
      </section>

      <section>
        <h2>9. Menores de edad</h2>
        <p>
          El sitio está dirigido a empresas y a personas mayores de edad. No recogemos datos de
          menores de forma consciente. Si detectamos que lo hicimos, los eliminamos.
        </p>
      </section>

      <section>
        <h2>10. Cambios en esta política</h2>
        <p>
          Podemos actualizar este documento. Cuando lo hagamos, cambiaremos la fecha de última
          actualización que aparece al inicio. Te recomendamos revisarlo de vez en cuando.
        </p>
      </section>
    </LegalPage>
  );
}
