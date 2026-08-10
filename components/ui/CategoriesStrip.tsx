'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import type { Category } from '@/types';

/**
 * Acordeón de categorías.
 *
 * En escritorio los paneles comparten una fila: el activo se expande y los demás
 * se contraen a una franja con el nombre en vertical. El panel activo cambia al
 * pasar el mouse o al enfocar con el teclado, y en táctil con un toque.
 *
 * En móvil el acordeón no funciona —no hay ancho que repartir ni hover—, así que
 * los paneles se apilan como tarjetas anchas. Es la misma información con otra
 * forma, no una versión recortada.
 *
 * La imagen de cada panel es la de la categoría en la base de datos, de modo que
 * añadir o quitar categorías desde el admin se refleja acá sin tocar código.
 */

/** Copia de apoyo por categoría. Si una no está, se usa el texto genérico. */
const COPY: Record<string, string> = {
  tomatodos:
    'Botellas y tomatodos deportivos en decenas de colores, con tu logo a todo color.',
  'bolsas-y-mochilas':
    'Bolsas ecológicas, mochilas y maletines personalizados para campañas y eventos.',
  'pad-mouse':
    'Mousepads rígidos, con gel o ergonómicos, impresos con el diseño de tu marca.',
};
const COPY_GENERICO = 'Personalizados con tu logo, listos para tu próxima campaña.';

interface Props {
  categories: Category[];
}

export default function CategoriesStrip({ categories }: Props) {
  const [activo, setActivo] = useState(0);
  const [esTactil, setEsTactil] = useState(false);

  // En táctil no hay hover: el panel se abre al tocarlo y el enlace se sigue en
  // el segundo toque. Se detecta una sola vez, al montar.
  useEffect(() => {
    setEsTactil(window.matchMedia('(hover: none)').matches);
  }, []);

  const abrir = useCallback((i: number) => setActivo(i), []);

  if (!categories?.length) return null;

  return (
    <section
      className="bg-white py-14 sm:py-20"
      aria-labelledby="categorias-heading"
    >
      <div className="container-wide">
        {/* ── Encabezado ── */}
        <header className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="categorias-heading"
              className="text-3xl font-bold tracking-tight text-brand-navy sm:text-4xl"
            >
              Explora nuestras{' '}
              <span className="relative whitespace-nowrap text-brand-turquoise">
                categorías
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-0 h-1 w-full rounded-full bg-brand-turquoise/30"
                />
              </span>
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-gray-500">
            Encuentra los productos ideales para potenciar tu marca y sorprender a tus
            clientes.
          </p>
        </header>

        {/* ══════════ ESCRITORIO — acordeón ══════════ */}
        <div
          className="hidden gap-3 md:flex md:h-[420px] lg:h-[460px]"
          onMouseLeave={() => setActivo(0)}
        >
          {categories.map((cat, i) => {
            const abierto = i === activo;
            return (
              <Link
                key={cat.id}
                href={`/catalogo?categoria=${cat.slug}`}
                aria-label={`Ver productos de ${cat.name}`}
                onMouseEnter={() => !esTactil && abrir(i)}
                onFocus={() => abrir(i)}
                onClick={(e) => {
                  // Táctil: el primer toque abre, el segundo navega.
                  if (esTactil && !abierto) {
                    e.preventDefault();
                    abrir(i);
                  }
                }}
                className={`
                  group relative isolate overflow-hidden rounded-2xl bg-brand-navy
                  transition-[flex-grow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
                  motion-reduce:transition-none
                  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4
                  focus-visible:outline-brand-turquoise
                  ${abierto ? 'flex-[5]' : 'flex-[1] hover:flex-[1.15]'}
                `}
              >
                {/* Fondo.
                    Va siempre a `cover`: la foto llena el panel de borde a borde.
                    Con las fotos cuadradas de hoy el recorte se come parte del
                    surtido, pero probamos `contain` y era peor — la imagen
                    quedaba flotando como un bloque pegado sobre el azul. A
                    medida que entren más categorías el panel abierto se estrecha,
                    se acerca al cuadrado de la foto y el recorte se reduce solo. */}
                <Image
                  src={cat.image ?? '/logo_sin_frase.webp'}
                  alt=""
                  fill
                  sizes="(max-width: 1280px) 60vw, 720px"
                  className={`
                    object-cover transition-transform duration-700
                    ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]
                    motion-reduce:transition-none motion-reduce:group-hover:scale-100
                    ${abierto ? 'scale-100' : 'scale-110'}
                  `}
                />

                {/* Velo: fuerte cuando está cerrado para que el texto vertical
                    se lea sobre cualquier foto; degradado cuando está abierto. */}
                <div
                  aria-hidden="true"
                  className={`
                    absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none
                    ${abierto
                      ? 'bg-gradient-to-t from-brand-navy via-brand-navy/70 to-brand-navy/10'
                      : 'bg-brand-navy/80'}
                  `}
                />

                {/* ─── Contenido abierto ─── */}
                <div
                  className={`
                    absolute inset-0 flex flex-col justify-between p-7 lg:p-8
                    transition-opacity duration-300
                    ${abierto ? 'opacity-100 delay-150' : 'pointer-events-none opacity-0'}
                  `}
                >
                  <span
                    aria-hidden="true"
                    className="font-bold leading-none tracking-tight text-white/25 text-6xl lg:text-7xl"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  <div className="max-w-sm">
                    <h3 className="text-2xl font-bold uppercase leading-tight tracking-tight text-white lg:text-3xl">
                      {cat.name}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/75">
                      {COPY[cat.slug] ?? COPY_GENERICO}
                    </p>
                    <span
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-turquoise
                                 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-turquoise/25
                                 transition-transform duration-300 group-hover:translate-x-1
                                 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    >
                      Explorar productos
                      <ArrowRight size={16} strokeWidth={2.5} />
                    </span>
                  </div>
                </div>

                {/* ─── Contenido cerrado ─── */}
                <div
                  className={`
                    absolute inset-0 flex flex-col items-center justify-between py-7
                    transition-opacity duration-300
                    ${abierto ? 'pointer-events-none opacity-0' : 'opacity-100 delay-150'}
                  `}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full
                               border border-white/40 text-white transition-colors duration-300
                               group-hover:border-white group-hover:bg-white/10"
                  >
                    <Plus size={20} strokeWidth={2} />
                  </span>

                  {/* El nombre en vertical: se lee de abajo hacia arriba. */}
                  <span
                    className="whitespace-nowrap text-lg font-bold uppercase tracking-wide text-white lg:text-xl"
                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                  >
                    {cat.name}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* ══════════ MÓVIL — tarjetas apiladas ══════════ */}
        <div className="flex flex-col gap-4 md:hidden">
          {categories.map((cat, i) => (
            <Link
              key={cat.id}
              href={`/catalogo?categoria=${cat.slug}`}
              aria-label={`Ver productos de ${cat.name}`}
              className="group relative isolate h-52 overflow-hidden rounded-2xl
                         focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4
                         focus-visible:outline-brand-turquoise"
            >
              <Image
                src={cat.image ?? '/logo_sin_frase.webp'}
                alt=""
                fill
                sizes="100vw"
                className="object-cover transition-transform duration-500 group-active:scale-105 motion-reduce:transition-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/65 to-brand-navy/15"
              />
              <div className="absolute inset-0 flex flex-col justify-between p-5">
                <span
                  aria-hidden="true"
                  className="text-4xl font-bold leading-none text-white/25"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-xl font-bold uppercase leading-tight tracking-tight text-white">
                    {cat.name}
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-aqua">
                    Explorar
                    <ArrowRight size={15} strokeWidth={2.5} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

    </section>
  );
}
