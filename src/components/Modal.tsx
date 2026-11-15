import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  abierto: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
}

export default function Modal({ abierto, titulo, onCerrar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      className="modal"
      onClose={onCerrar}
      onClick={(e) => {
        if (e.target === ref.current) onCerrar();
      }}
    >
      <div className="modal-cabecera">
        <h2>{titulo}</h2>
        <button type="button" onClick={onCerrar} aria-label="Cerrar">
          ✕
        </button>
      </div>
      <div className="modal-contenido">{abierto && children}</div>
    </dialog>
  );
}
