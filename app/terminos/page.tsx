import type { Metadata } from 'next';
import LegalPage, { Aviso, DatosEmpresa, EMPRESA } from '@/components/layout/LegalPage';

export const metadata: Metadata = {
  title: 'Términos y Condiciones',
  description:
    'Condiciones de uso de tienda.plastitex.pe: pedidos, personalización con logo, '
    + 'precios, pagos, entregas, cambios y devoluciones.',
  alternates: { canonical: '/terminos' },
};

const VENTAS = 'ventascorporativas@plastitex.pe';
const CORREO = 'info@plastitex.pe';

export default function TerminosPage() {
  return (
    <LegalPage
      titulo="Términos y Condiciones"
      descripcion="Las reglas del juego al comprar en tienda.plastitex.pe: cómo se confirma un pedido, cómo funcionan los precios por volumen y qué pasa con la personalización."
      actualizado="10 de agosto de 2026"
    >
      <section>
        <h2>1. Aceptación</h2>
        <p>
          El titular de este sitio es <strong>{EMPRESA.razonSocial}</strong>. Al usar{' '}
          <strong>tienda.plastitex.pe</strong>, hacer un pedido o solicitar una cotización,
          aceptas estas condiciones. Si no estás de acuerdo con alguna, no uses el sitio.
        </p>
        <DatosEmpresa />
      </section>

      <section>
        <h2>2. Productos y personalización</h2>
        <p>
          Fabricamos y comercializamos artículos publicitarios personalizables con el logo o
          diseño del cliente. Sobre la personalización:
        </p>
        <ul>
          <li>
            El cliente es responsable de contar con los <strong>derechos sobre el logo,
            marca o diseño</strong> que nos entrega para imprimir. Nos reservamos el derecho
            de rechazar un encargo si hay indicios de que se infringen derechos de terceros o
            si el contenido es ofensivo o ilegal.
          </li>
          <li>
            Los colores en pantalla son referenciales. Pueden existir <strong>variaciones de
            tono</strong> entre lo que ves y el producto impreso, propias del material y del
            proceso de impresión.
          </li>
          <li>
            Antes de producir enviamos una <strong>prueba o muestra digital</strong> del
            diseño. La producción arranca recién cuando el cliente la aprueba, y esa
            aprobación es la referencia para cualquier reclamo posterior.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Precios</h2>
        <ul>
          <li>Los precios están expresados en <strong>soles (S/)</strong>.</li>
          <li>
            Manejamos <strong>precios por volumen</strong>: el valor unitario baja al aumentar
            la cantidad, según los tramos publicados en cada producto.
          </li>
          <li>
            La <strong>personalización con logo</strong> puede tener un costo adicional según
            la técnica, el número de colores y la cantidad.
          </li>
          <li>
            Podemos actualizar precios en cualquier momento. El precio que vale es el vigente
            al momento de confirmar el pedido.
          </li>
          <li>
            Para volúmenes altos, el precio se cierra por <strong>cotización</strong> y no por
            el carrito del sitio.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Pedidos</h2>
        <p>
          Un pedido no queda confirmado con solo enviarlo: se confirma cuando validamos la
          disponibilidad, el diseño y el pago. Podemos rechazar o anular un pedido si no hay
          stock, si detectamos un error de precio evidente, si no logramos validar el pago o si
          no recibimos el material de personalización en un plazo razonable.
        </p>
      </section>

      <section>
        <h2>5. Pagos</h2>
        <p>
          Aceptamos tarjeta, Yape, Plin y transferencia bancaria. Los pagos con tarjeta y
          billeteras se procesan a través de <strong>Mercado Pago</strong>; los datos de tu
          tarjeta se ingresan en su plataforma y nunca pasan por nuestros servidores.
        </p>
        <p>
          En pedidos por volumen podemos solicitar un <strong>adelanto</strong> para iniciar
          producción, y el saldo antes del despacho.
        </p>
      </section>

      <section>
        <h2>6. Entregas</h2>
        <ul>
          <li>Realizamos envíos a todo el Perú a través de empresas de transporte.</li>
          <li>
            Los plazos que indicamos son <strong>estimados</strong> y se cuentan desde la
            aprobación del diseño y la confirmación del pago, no desde que se hace el pedido.
          </li>
          <li>
            El costo de envío depende del destino, el peso y el volumen, y se informa antes de
            cerrar la compra.
          </li>
          <li>
            Los retrasos atribuibles a la empresa de transporte, a un desastre natural o a
            causas de fuerza mayor escapan a nuestro control.
          </li>
        </ul>
      </section>

      <section>
        <h2>7. Cambios y devoluciones</h2>
        <Aviso>
          <p>
            <strong>Los productos personalizados no admiten devolución</strong> por
            arrepentimiento: llevan el logo del cliente y no pueden revenderse. Esto es una
            característica del producto, no una restricción comercial.
          </p>
        </Aviso>
        <p>Sí aceptamos cambio o reposición cuando:</p>
        <ul>
          <li>El producto llega con <strong>falla de fabricación</strong>.</li>
          <li>
            La impresión <strong>no corresponde</strong> al diseño que el cliente aprobó.
          </li>
          <li>El pedido llegó incompleto o equivocado.</li>
        </ul>
        <p>
          En esos casos, comunícate dentro de los <strong>7 días calendario</strong> desde que
          recibiste el pedido, con fotos del producto y el número de pedido, escribiendo a{' '}
          <a href={`mailto:${VENTAS}`}>{VENTAS}</a>. Los productos sin personalizar y en su
          estado original sí se rigen por el derecho de retracto que otorga la normativa de
          protección al consumidor.
        </p>
      </section>

      <section>
        <h2>8. Libro de Reclamaciones</h2>
        <p>
          Conforme al Código de Protección y Defensa del Consumidor, ponemos a tu disposición
          nuestro <a href="/reclamos">Libro de Reclamaciones virtual</a>. Presentar un reclamo
          ahí no impide que acudas a INDECOPI.
        </p>
      </section>

      <section>
        <h2>9. Propiedad intelectual</h2>
        <p>
          El contenido del sitio —textos, fotografías de producto, diseño e imagen de marca—
          pertenece a Plastitex, salvo los logos de clientes, que pertenecen a sus respectivos
          titulares. No está permitido reproducirlo con fines comerciales sin autorización
          escrita.
        </p>
      </section>

      <section>
        <h2>10. Responsabilidad</h2>
        <p>
          Hacemos lo razonable para que la información del sitio sea correcta y esté
          disponible, pero no garantizamos que esté libre de errores ni que el servicio sea
          ininterrumpido. Nuestra responsabilidad frente a un pedido se limita, como máximo, al
          monto efectivamente pagado por ese pedido.
        </p>
      </section>

      <section>
        <h2>11. Privacidad</h2>
        <p>
          El tratamiento de tus datos personales se rige por nuestra{' '}
          <a href="/privacidad">Política de Privacidad</a>.
        </p>
      </section>

      <section>
        <h2>12. Ley aplicable</h2>
        <p>
          Estas condiciones se rigen por las leyes de la República del Perú. Cualquier
          controversia se someterá a los jueces y tribunales de Lima.
        </p>
      </section>

      <section>
        <h2>13. Contacto</h2>
        <p>
          <strong>{EMPRESA.razonSocial}</strong> — RUC {EMPRESA.ruc}
          <br />
          {EMPRESA.direccion}
          <br />
          Ventas corporativas: <a href={`mailto:${VENTAS}`}>{VENTAS}</a>
          <br />
          Consultas generales: <a href={`mailto:${CORREO}`}>{CORREO}</a>
        </p>
      </section>
    </LegalPage>
  );
}
