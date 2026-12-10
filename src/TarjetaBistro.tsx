import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';

interface TarjetaBistroProps {
  children: ReactNode;
  className?: string;
  intensidad?: number;
}

export function TarjetaBistro({ children, className = '', intensidad = 2 }: TarjetaBistroProps) {
  const refTarjeta = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(false);
  const [rotacion, setRotacion] = useState<string>(
    'perspective(1000px) rotateX(0deg) rotateY(0deg)'
  );

  useEffect(() => {
    const nodo = refTarjeta.current;
    if (!nodo) return;

    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (entrada.isIntersecting) {
            setVisible(true);
            observador.unobserve(entrada.target);
          }
        }
      },
      { threshold: 0.08 }
    );

    observador.observe(nodo);
    return () => observador.disconnect();
  }, []);

  function alMover(e: MouseEvent<HTMLDivElement>) {
    const nodo = refTarjeta.current;
    if (!nodo) return;
    const rect = nodo.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotY = ((x - rect.width / 2) / (rect.width / 2)) * intensidad;
    const rotX = -((y - rect.height / 2) / (rect.height / 2)) * intensidad;
    setRotacion(`perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`);
  }

  function alSalir() {
    setRotacion('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  }

  return (
    <div
      ref={refTarjeta}
      onMouseMove={alMover}
      onMouseLeave={alSalir}
      className={`tarjeta-bistro ${visible ? 'visible' : ''} ${className}`}
      style={{ transform: rotacion }}
    >
      {children}
    </div>
  );
}