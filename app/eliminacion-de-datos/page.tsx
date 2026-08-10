import type { Metadata } from 'next';
import LegalPage, { Aviso, DatosEmpresa, EMPRESA } from '@/components/layout/LegalPage';

export const metadata: Metadata = {
  title: 'Eliminación de datos',
  description:
    'Cómo pedir que Plastitex elimine tus datos personales: qué enviar, en cuánto tiempo '
    + 'respondemos y qué información estamos obligados a conservar.',
  alternates: { canonical: '/eliminacion-de-datos' },
};

const CORREO = 'info@plastitex.pe';

export default function EliminacionDeDatosPage() {
  return (
    <LegalPage
      titulo="Eliminación de datos"
      descripcion="Puedes pedirnos que borremos tus datos personales cuando quieras. Aquí está exactamente cómo hacerlo y qué esperar."
      actualizado="10 de agosto de 2026"
    >
      <section>
        <h2>Responsable del tratamiento</h2>
        <p>
          Tus datos son tratados por <strong>{EMPRESA.razonSocial}</strong>, que es quien
          atiende esta solicitud.
        </p>
        <DatosEmpresa />
      </section>

      <section>
        <h2>Cómo solicitarlo</h2>
        <p>
          Escríbenos a <a href={`mailto:${CORREO}`}>{CORREO}</a> con el asunto{' '}
          <strong>«Eliminación de datos»</strong> e incluye:
        </p>
        <ul>
          <li>Tu nombre completo o razón social.</li>
          <li>
            El <strong>correo electrónico</strong> y/o el <strong>número de teléfono</strong>{' '}
            con los que nos contactaste o hiciste tus pedidos. Los necesitamos para encontrar
            tu información.
          </li>
          <li>
            Si aplica, el <strong>número o código de pedido</strong>.
          </li>
          <li>
            Qué quieres eliminar: <strong>todo</strong>, solo tus{' '}
            <strong>conversaciones de WhatsApp</strong>, o solo tus{' '}
            <strong>datos de contacto para envíos comerciales</strong>.
          </li>
        </ul>
        <p>
          Para proteger tu información podemos pedirte que confirmes tu identidad antes de
          proceder — por ejemplo, respondiendo desde el mismo correo con el que compraste.
        </p>
      </section>

      <section>
        <h2>Plazo de respuesta</h2>
        <p>
          Confirmamos la recepción en un plazo máximo de <strong>2 días hábiles</strong> y
          completamos la eliminación dentro de los <strong>20 días hábiles</strong> que
          establece la normativa peruana de protección de datos personales. Te avisamos por
          correo cuando esté hecho.
        </p>
      </section>

      <section>
        <h2>Qué se elimina</h2>
        <ul>
          <li>Tus datos de contacto: nombre, correo, teléfono y direcciones de entrega.</li>
          <li>El historial de conversaciones de WhatsApp asociado a tu número.</li>
          <li>Las cotizaciones que no derivaron en una compra.</li>
          <li>Los archivos de personalización (logos y diseños) que nos enviaste.</li>
        </ul>
      </section>

      <section>
        <h2>Qué no podemos eliminar</h2>
        <Aviso>
          <p>
            Hay información que estamos <strong>obligados por ley</strong> a conservar, aunque
            solicites su eliminación.
          </p>
        </Aviso>
        <ul>
          <li>
            <strong>Comprobantes de pago y registros contables</strong> — la normativa
            tributaria peruana exige conservarlos durante los plazos de fiscalización, aunque
            pidas la eliminación del resto.
          </li>
          <li>
            <strong>Reclamos del Libro de Reclamaciones</strong> — deben conservarse por el
            plazo que fija la normativa de protección al consumidor.
          </li>
          <li>
            <strong>Información necesaria para un pedido en curso</strong> — si tienes un
            pedido sin entregar, la eliminación se aplica una vez concluido.
          </li>
        </ul>
        <p>
          En esos casos, restringimos el uso de esos datos únicamente al fin legal que obliga a
          conservarlos: no se usan para contactarte ni con fines comerciales.
        </p>
      </section>

      <section>
        <h2>Datos en servicios de terceros</h2>
        <p>
          Algunos datos existen también en plataformas que no controlamos. Para eliminarlos
          allí, hay que hacerlo en cada una:
        </p>
        <ul>
          <li>
            <strong>WhatsApp</strong> — los mensajes en tu propio teléfono los borras tú desde
            la aplicación. Nosotros eliminamos la copia que tenemos en nuestros sistemas.
          </li>
          <li>
            <strong>Mercado Pago</strong> — los datos de tus pagos los gestiona Mercado Pago
            bajo su propia política; debes solicitarlo directamente a ellos.
          </li>
          <li>
            <strong>Meta y Google</strong> — los datos de publicidad y analítica se gestionan
            desde la configuración de privacidad de tu cuenta en cada plataforma.
          </li>
        </ul>
      </section>

      <section>
        <h2>Otros derechos</h2>
        <p>
          Además de la eliminación, puedes pedir <strong>acceso</strong> a tus datos,{' '}
          <strong>rectificarlos</strong> si están equivocados u <strong>oponerte</strong> a un
          uso concreto sin llegar a borrarlo todo. Están detallados en nuestra{' '}
          <a href="/privacidad">Política de Privacidad</a>.
        </p>
        <p>
          Si no atendemos tu solicitud como corresponde, puedes acudir a la Autoridad Nacional
          de Protección de Datos Personales del Ministerio de Justicia y Derechos Humanos.
        </p>
      </section>
    </LegalPage>
  );
}
