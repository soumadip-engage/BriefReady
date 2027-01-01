import { useRef, useState, type ReactNode } from 'react';
export function Canvas({ children }: { children: ReactNode }) {
  const [scale, zoom] = useState(100);
  const [list, toggle] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<number[]>([]);
  return (
    <>
      <div className="map-tools">
        <button onClick={() => toggle(!list)}>{list ? 'Show map' : 'List view'}</button>
        {!list && (
          <>
            <button aria-label="Zoom out" disabled={scale <= 50} onClick={() => zoom(scale - 10)}>
              −
            </button>
            <output>{scale}%</output>
            <button aria-label="Zoom in" disabled={scale >= 180} onClick={() => zoom(scale + 10)}>
              +
            </button>
            <button
              onClick={() => {
                const el = box.current!;
                zoom(Math.max(30, Math.min(100, Math.floor(el.clientWidth / 7.6) * 1)));
                el.scrollTo(0, 0);
              }}
            >
              Fit width
            </button>
          </>
        )}
      </div>
      <div
        ref={box}
        tabIndex={0}
        aria-label="Scope branches"
        role="region"
        className={list ? 'map-list' : 'map-window'}
        onPointerDown={(e) => {
          if (list || e.pointerType !== 'mouse' || (e.target as Element).closest('button,summary'))
            return;
          const el = e.currentTarget;
          drag.current = [e.clientX + el.scrollLeft, e.clientY + el.scrollTop];
          el.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const el = e.currentTarget;
          if (el.hasPointerCapture(e.pointerId) && e.pointerType === 'mouse')
            el.scrollTo(drag.current[0] - e.clientX, drag.current[1] - e.clientY);
        }}
      >
        <div style={{ zoom: list ? 1 : scale / 100 }}>{children}</div>
      </div>
    </>
  );
}
export function DocumentReader({ value }: { value: string }) {
  const parts = value.split(/\n\n(?=## )/);
  const doc = useRef<HTMLDivElement>(null);
  return (
    <div ref={doc}>
      <nav aria-label="Blueprint sections" className="sheets">
        {parts.map((part, i) => (
          <button key={i} onClick={() => doc.current?.querySelectorAll('pre')[i].focus()}>
            {String(i + 1).padStart(2, '0')} ·{' '}
            {part.split('\n')[0].replace(/^#+ /, '').split(' · ')[0]}
          </button>
        ))}
      </nav>
      {parts.map((part, i) => (
        <pre tabIndex={-1} key={i}>
          {part}
        </pre>
      ))}
    </div>
  );
}
