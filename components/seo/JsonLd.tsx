type JsonLdData = Record<string, unknown> | Record<string, unknown>[];

/**
 * Renderiza datos estructurados schema.org como <script type="application/ld+json">.
 * Se usa desde Server Components (product, layout) para que Google los lea en el
 * HTML inicial. Escapamos "<" para que ningún contenido pueda cerrar el <script>.
 */
export default function JsonLd({ data }: { data: JsonLdData }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
