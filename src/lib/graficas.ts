import { ETIQUETA, type FilaEstudiante, type Resumen } from "./analisis";
import type { Nivel } from "./clasificacion";

export interface Serie {
  clave: string;
  nombre: string;
  color?: string;
}
export type FilaGrafica = {
  etiqueta: string;
  [clave: string]: string | number;
};

export const SERIE_PRE: Serie = {
  clave: "pre",
  nombre: "Pre-Test",
  color: "#EA580C",
};
export const SERIE_POST: Serie = {
  clave: "post",
  nombre: "Post-Test",
  color: "#2563eb",
};

const NIVELES: Nivel[] = ["literal", "inferencial", "critico"];

/** Porcentaje con un decimal. Sin total, 0. */
export const porcentaje = (n: number, total: number) =>
  total ? Math.round((n * 1000) / total) / 10 : 0;

/**
 * Gráfica 1: porcentaje de estudiantes en cada nivel, Pre vs Post.
 * Los campos `*_n` y `*_total` alimentan el texto del tooltip ("12 de 30 estudiantes").
 */
export function datosNiveles(r: Resumen): FilaGrafica[] {
  return NIVELES.map((n) => ({
    etiqueta: ETIQUETA[n],
    pre: porcentaje(r.pre[n], r.incluidos),
    pre_n: r.pre[n],
    pre_total: r.incluidos,
    post: porcentaje(r.post[n], r.incluidos),
    post_n: r.post[n],
    post_total: r.incluidos,
  }));
}

/**
 * Gráfica 2: respuestas A, B y C de un estudiante, en porcentaje de lo que contestó
 * en cada prueba. Solo incluye las series de las pruebas que tiene cargadas.
 */
export function datosEstudiante(f: FilaEstudiante): {
  datos: FilaGrafica[];
  series: Serie[];
} {
  const series: Serie[] = [];
  if (f.pre) series.push(SERIE_PRE);
  if (f.post) series.push(SERIE_POST);

  const opciones = [
    { letra: "A", campo: "literal" },
    { letra: "B", campo: "inferencial" },
    { letra: "C", campo: "critico" },
  ] as const;

  const datos = opciones.map(({ letra, campo }) => {
    const fila: FilaGrafica = { etiqueta: `Opción ${letra}` };
    const pruebas = [
      { clave: "pre", r: f.pre },
      { clave: "post", r: f.post },
    ];
    for (const { clave, r } of pruebas) {
      if (!r) continue;
      fila[clave] = porcentaje(r[campo], r.total);
      fila[`${clave}_n`] = r[campo];
      fila[`${clave}_total`] = r.total;
    }
    return fila;
  });

  return { datos, series };
}
