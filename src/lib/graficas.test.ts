import { describe, it, expect } from "vitest";
import { datosNiveles, datosEstudiante, porcentaje } from "./graficas";
import type { FilaEstudiante, Resumen } from "./analisis";

describe("porcentaje", () => {
  it("redondea a un decimal y no divide por cero", () => {
    expect(porcentaje(5, 10)).toBe(50);
    expect(porcentaje(1, 3)).toBe(33.3);
    expect(porcentaje(0, 0)).toBe(0);
  });
});

describe("datosNiveles", () => {
  const resumen: Resumen = {
    total: 4,
    incluidos: 4,
    excluidos: 0,
    pre: { literal: 3, inferencial: 1, critico: 0 },
    post: { literal: 1, inferencial: 1, critico: 2 },
    mejoraron: 2,
    iguales: 1,
    bajaron: 1,
  };

  it("calcula el porcentaje por nivel en Pre y Post", () => {
    const datos = datosNiveles(resumen);
    expect(datos[0]).toMatchObject({
      etiqueta: "Literal",
      pre: 75,
      post: 25,
      pre_n: 3,
      pre_total: 4,
    });
    expect(datos[2]).toMatchObject({ etiqueta: "Crítico", pre: 0, post: 50 });
  });
});

describe("datosEstudiante", () => {
  const base: FilaEstudiante = {
    codigo: "INC-1",
    grupo_id: null,
    grupo: null,
    pre: {
      literal: 5,
      inferencial: 4,
      critico: 1,
      total: 10,
      nivel: "literal",
    },
    post: {
      literal: 2,
      inferencial: 3,
      critico: 5,
      total: 10,
      nivel: "critico",
    },
    motivos: [],
    incluido: true,
    cambio: "mejoro",
  };

  it("arma las 6 barras en porcentaje (A, B y C en Pre y Post)", () => {
    const { datos, series } = datosEstudiante(base);
    expect(series.map((s) => s.clave)).toEqual(["pre", "post"]);
    expect(datos[0]).toMatchObject({ etiqueta: "Opción A", pre: 50, post: 20 });
    expect(datos[2]).toMatchObject({ etiqueta: "Opción C", pre: 10, post: 50 });
  });

  it("sin Post-Test solo devuelve la serie del Pre", () => {
    const { datos, series } = datosEstudiante({
      ...base,
      post: null,
      incluido: false,
    });
    expect(series.map((s) => s.clave)).toEqual(["pre"]);
    expect(datos[0]).not.toHaveProperty("post");
  });
});
