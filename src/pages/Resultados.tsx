import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import Modal from "../components/Modal";
import IconoInfo from "../components/IconoInfo";
import {
  datosNiveles,
  datosEstudiante,
  SERIE_PRE,
  SERIE_POST,
} from "../lib/graficas";
import Encabezado from "../components/Encabezado";
import {
  MIN_RESPUESTAS,
  type Nivel,
  type Resultado,
} from "../lib/clasificacion";
import { listarExamenes, type ExamenResumen } from "../lib/captura";
import {
  cargarResultados,
  cargarPorPregunta,
  type FilaResultado,
  type FilaPregunta,
} from "../lib/resultados";
import {
  armarFilas,
  resumir,
  resumirSoloPre,
  hayPostValido,
  sumarPorPregunta,
  sumarPorTexto,
  ETIQUETA,
  CAMBIO,
  type SumaPregunta,
  type FilaEstudiante,
} from "../lib/analisis";
import { exportarExcel } from "../lib/exportar";
import Cargando from "../components/Cargando";

const NIVELES: Nivel[] = ["literal", "inferencial", "critico"];
const pct = (n: number, total: number) =>
  total ? `${Math.round((n * 100) / total)}%` : "—";
const conteo = (i: Resultado | null) =>
  i ? `${i.literal}-${i.inferencial}-${i.critico}` : "—";

const GraficaBarras = lazy(() => import("../components/GraficaBarras"));

export default function Resultados() {
  const [examenes, setExamenes] = useState<ExamenResumen[]>([]);
  const [resultados, setResultados] = useState<FilaResultado[]>([]);
  const [porPregunta, setPorPregunta] = useState<FilaPregunta[]>([]);
  const [preId, setPreId] = useState<number | null>(null);
  const [postId, setPostId] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([listarExamenes(), cargarResultados(), cargarPorPregunta()])
      .then(([ex, res, pp]) => {
        setExamenes(ex);
        setResultados(res);
        setPorPregunta(pp);
        const elegir = (tipo: "pre" | "post") =>
          (
            ex.find((e) => e.tipo === tipo && e.activo) ??
            ex.find((e) => e.tipo === tipo)
          )?.id ?? null;
        setPreId(elegir("pre"));
        setPostId(elegir("post"));
      })
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  }, []);

  const filas = useMemo(
    () => armarFilas(resultados, preId, postId),
    [resultados, preId, postId],
  );
  const soloPre = useMemo(
    () => filas.length > 0 && !hayPostValido(filas),
    [filas],
  );
  const resumen = useMemo(
    () => (soloPre ? resumirSoloPre(filas) : resumir(filas)),
    [filas, soloPre],
  );
  const sumasPre = useMemo(
    () => sumarPorPregunta(porPregunta, preId, "todos"),
    [porPregunta, preId],
  );
  const sumasPost = useMemo(
    () => sumarPorPregunta(porPregunta, postId, "todos"),
    [porPregunta, postId],
  );

  const nombreExamen = (id: number | null) =>
    examenes.find((e) => e.id === id)?.nombre ?? "—";

  async function exportar() {
    const fecha = new Date().toISOString().slice(0, 10);
    await exportarExcel(
      filas,
      [
        {
          prueba: "Pre-Test",
          examen: nombreExamen(preId),
          preguntas: sumasPre,
        },
        {
          prueba: "Post-Test",
          examen: nombreExamen(postId),
          preguntas: sumasPost,
        },
      ],
      `resultados-lectura-${fecha}`,
    );
  }

  const [vistaNiveles, setVistaNiveles] = useState<"ambos" | "pre" | "post">(
    "ambos",
  );
  const [verEstudiante, setVerEstudiante] = useState<FilaEstudiante | null>(
    null,
  );

  const datosGrafica = useMemo(() => datosNiveles(resumen), [resumen]);
  const seriesGrafica = soloPre
    ? [SERIE_PRE]
    : vistaNiveles === "pre"
      ? [SERIE_PRE]
      : vistaNiveles === "post"
        ? [SERIE_POST]
        : [SERIE_PRE, SERIE_POST];

  if (cargando) {
    return (
      <div className="captura">
        <Encabezado />
        <Cargando texto="Cargando resultados…" />
      </div>
    );
  }
  if (error)
    return <p>No se pudieron cargar los resultados. Recarga la página.</p>;

  return (
    <div className="captura">
      <Encabezado />
      <h1>Resultados</h1>

      <div className="controles">
        <label>
          Pre-Test
          <select
            value={preId ?? ""}
            onChange={(e) => setPreId(Number(e.target.value))}
          >
            {examenes
              .filter((e) => e.tipo === "pre")
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
          </select>
        </label>
        <label>
          Post-Test
          <select
            value={postId ?? ""}
            onChange={(e) => setPostId(Number(e.target.value))}
          >
            {examenes
              .filter((e) => e.tipo === "post")
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
          </select>
        </label>
        <button
          type="button"
          className="primario"
          onClick={exportar}
          disabled={filas.length === 0}
        >
          Exportar a Excel
        </button>
      </div>

      <section>
        <h2>Resumen</h2>

        {soloPre && (
          <p className="editando">
            Aún no hay Post-Test válidos: se muestran solo los resultados del
            Pre-Test.
          </p>
        )}

        <p>
          {resumen.total} estudiantes ·{" "}
          {soloPre ? (
            <>
              <strong>{resumen.incluidos}</strong> con Pre-Test válido ·{" "}
              {resumen.excluidos} sin Pre-Test válido
            </>
          ) : (
            <>
              <strong>{resumen.incluidos}</strong> incluidos en el análisis ·{" "}
              {resumen.excluidos} excluidos
            </>
          )}
        </p>

        <table>
          <thead>
            <tr>
              <th>Nivel</th>
              <th>Pre-Test</th>
              <th>Post-Test</th>
            </tr>
          </thead>
          <tbody>
            {NIVELES.map((n) => (
              <tr key={n}>
                <td>{ETIQUETA[n]}</td>
                <td>
                  {resumen.pre[n]} ({pct(resumen.pre[n], resumen.incluidos)})
                </td>
                <td>
                  {soloPre
                    ? "—"
                    : `${resumen.post[n]} (${pct(resumen.post[n], resumen.incluidos)})`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!soloPre && (
          <p>
            Mejoraron: <strong>{resumen.mejoraron}</strong> · Igual:{" "}
            <strong>{resumen.iguales}</strong> · Bajaron:{" "}
            <strong>{resumen.bajaron}</strong>
          </p>
        )}
      </section>

      <section>
        <h2>Estudiantes por nivel</h2>

        {!soloPre && (
          <div
            className="segmentado"
            role="group"
            aria-label="Pruebas a mostrar"
          >
            {(["ambos", "pre", "post"] as const).map((op) => (
              <button
                key={op}
                type="button"
                className={vistaNiveles === op ? "activo" : ""}
                aria-pressed={vistaNiveles === op}
                onClick={() => setVistaNiveles(op)}
              >
                {op === "ambos"
                  ? "Pre y Post"
                  : op === "pre"
                    ? "Solo Pre-Test"
                    : "Solo Post-Test"}
              </button>
            ))}
          </div>
        )}

        {resumen.incluidos === 0 ? (
          <p>
            {soloPre
              ? "No hay estudiantes con Pre-Test válido para graficar."
              : "No hay estudiantes incluidos en el análisis para graficar."}
          </p>
        ) : (
          <Suspense fallback={<Cargando texto="Cargando gráfica…" />}>
            <GraficaBarras
              titulo="Porcentaje de estudiantes por nivel de lectura"
              datos={datosGrafica}
              series={seriesGrafica}
              porcentaje
              unidad="estudiantes"
            />
          </Suspense>
        )}
        <p className="ayuda">
          {soloPre
            ? `Porcentaje sobre los ${resumen.incluidos} estudiantes con Pre-Test válido (aún no hay Post-Test).`
            : `Porcentaje sobre los ${resumen.incluidos} estudiantes incluidos en el análisis.`}
        </p>
      </section>

      <section>
        <h2>Por estudiante</h2>
        <div className="tabla-scroll">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Pre (A-B-C)</th>
                <th>Pre nivel</th>
                <th>Post (A-B-C)</th>
                <th>Post nivel</th>
                <th>Cambio</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.codigo} className={f.incluido ? "" : "excluido"}>
                  <td>{f.codigo}</td>
                  <td>{conteo(f.pre)}</td>
                  <td>{f.pre?.nivel ? ETIQUETA[f.pre.nivel] : "—"}</td>
                  <td>{conteo(f.post)}</td>
                  <td>{f.post?.nivel ? ETIQUETA[f.post.nivel] : "—"}</td>
                  <td>{f.cambio ? CAMBIO[f.cambio] : "—"}</td>
                  <td>
                    <div className="estado-celda">
                      <span>{f.incluido ? "Incluido" : "Excluido"}</span>
                      {!f.incluido && (
                        <IconoInfo texto={f.motivos.join("\n")} />
                      )}
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="boton-chico boton-grafica"
                      onClick={() => setVerEstudiante(f)}
                      title="Ver gráfica"
                      aria-label={`Ver gráfica de ${f.codigo}`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M4 20V11" />
                        <path d="M10 20V4" />
                        <path d="M16 20V8" />
                        <path d="M3 20.5H21" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
              {filas.length === 0 && (
                <tr>
                  <td colSpan={7}>No hay datos para mostrar.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <TablaSumas
        tipo="pre"
        titulo={`${nombreExamen(preId)}`}
        sumas={sumasPre}
      />
      <TablaSumas
        tipo="post"
        titulo={`${nombreExamen(postId)}`}
        sumas={sumasPost}
      />
      <p className="ayuda">
        Las sumas por pregunta incluyen solo los intentos con al menos{" "}
        {MIN_RESPUESTAS} respuestas en ese examen.
      </p>
      <Modal
        abierto={verEstudiante !== null}
        titulo={verEstudiante ? `Estudiante ${verEstudiante.codigo}` : ""}
        onCerrar={() => setVerEstudiante(null)}
      >
        {verEstudiante && <GraficaEstudiante fila={verEstudiante} />}
      </Modal>
    </div>
  );
}

function TablaSumas({
  tipo,
  titulo,
  sumas,
}: {
  tipo: "pre" | "post";
  titulo: string;
  sumas: SumaPregunta[];
}) {
  if (sumas.length === 0) return null;
  const textos = sumarPorTexto(sumas);
  return (
    <section>
      <h1>{titulo + ` (${tipo})`}</h1>
      <h2>Por pregunta</h2>
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Pregunta</th>
              <th>Texto</th>
              <th>A</th>
              <th>B</th>
              <th>C</th>
            </tr>
          </thead>
          <tbody>
            {sumas.map((s) => (
              <tr key={s.numero}>
                <td>{s.numero}</td>
                <td>{s.texto ?? "—"}</td>
                <td>{s.a}</td>
                <td>{s.b}</td>
                <td>{s.c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Por texto</h2>
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>Texto</th>
              <th>Preguntas</th>
              <th>A</th>
              <th>B</th>
              <th>C</th>
            </tr>
          </thead>
          <tbody>
            {textos.map((t) => (
              <tr key={t.texto}>
                <td>{t.texto}</td>
                <td>{t.preguntas.join(", ")}</td>
                <td>{t.a}</td>
                <td>{t.b}</td>
                <td>{t.c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function GraficaEstudiante({ fila }: { fila: FilaEstudiante }) {
  const { datos, series } = useMemo(() => datosEstudiante(fila), [fila]);

  return (
    <>
      {!fila.pre && (
        <p className="editando">Este estudiante no tiene Pre-Test cargado.</p>
      )}
      {!fila.post && (
        <p className="editando">Este estudiante no tiene Post-Test cargado.</p>
      )}
      {!fila.incluido && fila.pre && fila.post && (
        <p className="editando">
          Excluido del análisis: {fila.motivos.join("; ")}.
        </p>
      )}

      <Suspense fallback={<Cargando texto="Cargando gráfica…" />}>
        <GraficaBarras
          titulo="Respuestas por opción (% de lo contestado en cada prueba)"
          datos={datos}
          series={series}
          porcentaje
          unidad="respuestas"
        />
      </Suspense>
    </>
  );
}
