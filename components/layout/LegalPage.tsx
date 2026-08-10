import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

/**
 * Identificación legal de la empresa. Vive acá y no repetida en cada página
 * porque aparece en las tres y un dato legal desalineado entre documentos es
 * peor que no tenerlo.
 */
export const EMPRESA = {
  razonSocial: 'PLASTITEX DEL PERÚ S.A.C.',
  ruc: '20609204002',
  direccion: 'Jr. Ancash N.° 919, Int. Lote 1 — Lima, Lima, Lima, Perú',
  correo: 'info@plastitex.pe',
  ventas: 'ventascorporativas@plastitex.pe',
} as const;

/** Ficha de identificación del titular, para encabezar un documento legal. */
export function DatosEmpresa() {
  return (
    <dl className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm">
      <div className="flex flex-col gap-1 sm:flex-row sm:gap-3">
        <dt className="w-32 shrink-0 font-medium text-slate-500">Razón social</dt>
        <dd className="text-slate-800">{EMPRESA.razonSocial}</dd>
      </div>
      <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:gap-3">
        <dt className="w-32 shrink-0 font-medium text-slate-500">RUC</dt>
        <dd className="text-slate-800 tabular-nums">{EMPRESA.ruc}</dd>
      </div>
      <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:gap-3">
        <dt className="w-32 shrink-0 font-medium text-slate-500">Domicilio fiscal</dt>
        <dd className="text-slate-800">{EMPRESA.direccion}</dd>
      </div>
      <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:gap-3">
        <dt className="w-32 shrink-0 font-medium text-slate-500">Correo</dt>
        <dd>
          <a
            href={`mailto:${EMPRESA.correo}`}
            className="font-medium text-brand-turquoise underline underline-offset-2 hover:text-brand-teal"
          >
            {EMPRESA.correo}
          </a>
        </dd>
      </div>
    </dl>
  );
}

/**
 * Envoltorio común de las páginas legales (privacidad, términos, eliminación
 * de datos). Son documentos largos y de lectura seguida: la prioridad es el
 * ancho de línea y la jerarquía, no la decoración.
 *
 * `actualizado` se escribe a mano en cada página. A propósito NO se usa una
 * fecha automática: un documento legal debe declarar cuándo se revisó su
 * contenido, no cuándo se recompiló el sitio.
 */
export default function LegalPage({
  titulo,
  descripcion,
  actualizado,
  children,
}: {
  titulo: string;
  descripcion: string;
  actualizado: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white">
      <header className="border-b border-slate-200 bg-brand-light">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
          <nav aria-label="Ruta" className="mb-5 flex items-center gap-1.5 text-sm text-slate-500">
            <Link href="/" className="transition-colors hover:text-brand-turquoise">
              Inicio
            </Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <span className="text-slate-700">{titulo}</span>
          </nav>
          <h1 className="text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl">
            {titulo}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">{descripcion}</p>
          <p className="mt-5 text-sm text-slate-500">
            Última actualización: <time>{actualizado}</time>
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <div
          className="
            space-y-8
            [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-brand-navy
            [&_h2]:scroll-mt-24 first:[&_h2]:mt-0
            [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-800
            [&_p]:mt-3 [&_p]:leading-relaxed [&_p]:text-slate-700
            [&_ul]:mt-3 [&_ul]:space-y-2 [&_ul]:pl-5
            [&_li]:list-disc [&_li]:leading-relaxed [&_li]:text-slate-700
            [&_li]:marker:text-brand-turquoise
            [&_a]:font-medium [&_a]:text-brand-turquoise [&_a]:underline
            [&_a]:underline-offset-2 hover:[&_a]:text-brand-teal
            [&_strong]:font-semibold [&_strong]:text-slate-900
          "
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** Bloque destacado para avisos que el usuario no debe pasar por alto. */
export function Aviso({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border-l-4 border-brand-turquoise bg-brand-light p-5">
      <div className="[&_p]:mt-0 [&_p]:text-slate-700 [&_p+p]:mt-3">{children}</div>
    </div>
  );
}
