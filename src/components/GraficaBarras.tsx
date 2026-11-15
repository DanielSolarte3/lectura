import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { FilaGrafica, Serie } from "../lib/graficas";

const COLORES = ["#2563eb", "#EA580C", "#16a34a"];

interface Props {
  titulo?: string;
  datos: FilaGrafica[];
  series: Serie[]; // 1 serie = barras simples; 2 o más = agrupadas
  porcentaje?: boolean; // eje de 0 a 100 con "%"
  unidad?: string; // texto del tooltip: "estudiantes", "respuestas"…
  altura?: number;
}

export default function GraficaBarras({
  titulo,
  datos,
  series,
  porcentaje = false,
  unidad = "",
  altura = 320,
}: Props) {
  // Ancho mínimo según el número de barras; si no cabe, se desplaza de lado
  const ancho = Math.max(datos.length * (series.length * 44 + 32), 300);

  return (
    <figure className="grafica">
      {titulo && <figcaption>{titulo}</figcaption>}
      <div className="grafica-scroll">
        <div style={{ minWidth: ancho, height: altura }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              key={series.map((s) => s.clave).join("|")}
              data={datos}
              margin={{ top: 22, right: 12, left: 0, bottom: 4 }}
            >
              <CartesianGrid vertical={false} stroke="#e5e7eb" />
              <XAxis
                dataKey="etiqueta"
                tick={{ fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                domain={porcentaje ? [0, 100] : [0, "auto"]}
                tickFormatter={(v: number) =>
                  porcentaje ? `${v}%` : String(v)
                }
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={44}
              />
              <Tooltip
                isAnimationActive={false}
                allowEscapeViewBox={{ x: false, y: false }}
                cursor={{ fill: "rgba(37, 99, 235, .06)" }}
                formatter={(valor, nombre, entrada) => {
                  const v = Number(valor);
                  const texto = porcentaje ? `${v}%` : String(v);
                  const serie = series.find((s) => s.nombre === nombre);
                  const fila = (entrada as unknown as { payload?: FilaGrafica })
                    .payload;
                  const n =
                    serie && fila ? fila[`${serie.clave}_n`] : undefined;
                  const total =
                    serie && fila ? fila[`${serie.clave}_total`] : undefined;
                  return n !== undefined && total !== undefined
                    ? `${texto} (${n} de ${total}${unidad ? " " + unidad : ""})`
                    : texto;
                }}
              />
              {series.map((s, i) => (
                <Bar
                  key={s.clave}
                  dataKey={s.clave}
                  name={s.nombre}
                  fill={s.color ?? COLORES[i % COLORES.length]}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                >
                  <LabelList
                    dataKey={s.clave}
                    position="top"
                    formatter={(valor: unknown) =>
                      porcentaje ? `${Number(valor)}%` : String(valor)
                    }
                    style={{ fontSize: 11, fill: "#6b7280" }}
                  />
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {series.length > 1 && (
        <ul className="leyenda">
          {series.map((s, i) => (
            <li key={s.clave}>
              <span
                className="leyenda-color"
                style={{ background: s.color ?? COLORES[i % COLORES.length] }}
              />
              {s.nombre}
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}
