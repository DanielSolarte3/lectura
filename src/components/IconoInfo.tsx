import { useEffect, useState, type SyntheticEvent } from "react";

interface Props {
  texto: string; // los saltos de línea (\n) se respetan
}

export default function IconoInfo({ texto }: Props) {
  const [globo, setGlobo] = useState<{
    x: number;
    y: number;
    abajo: boolean;
  } | null>(null);
  const visible = globo !== null;

  function mostrar(e: SyntheticEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const mitad = 136; // mitad del ancho máximo del globo + margen
    const x = Math.min(
      Math.max(r.left + r.width / 2, mitad),
      window.innerWidth - mitad,
    );
    const abajo = r.top < 100; // si no hay espacio arriba, el globo sale debajo
    setGlobo({ x, y: abajo ? r.bottom : r.top, abajo });
  }

  // El globo está fijo en pantalla: si algo se desplaza, se oculta
  useEffect(() => {
    if (!visible) return;
    const ocultar = () => setGlobo(null);
    window.addEventListener("scroll", ocultar, true);
    return () => window.removeEventListener("scroll", ocultar, true);
  }, [visible]);

  return (
    <>
      <span
        className="info-icono"
        tabIndex={0}
        role="img"
        aria-label={texto.replace(/\n/g, ". ")}
        onMouseEnter={mostrar}
        onMouseLeave={() => setGlobo(null)}
        onFocus={mostrar}
        onBlur={() => setGlobo(null)}
      >
        i
      </span>
      {globo && (
        <span
          className={globo.abajo ? "info-globo abajo" : "info-globo"}
          style={{ left: globo.x, top: globo.y }}
          aria-hidden="true"
        >
          {texto}
        </span>
      )}
    </>
  );
}
