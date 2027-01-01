import { useState } from 'react';
import {
  Check,
  CircleHelp,
  AlertCircle,
  ArrowUpRight,
  RotateCcw,
  Pause,
  Play,
  FileText,
  Sparkles,
  MessageSquareText,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export function Prism({ example }: { example: () => void }) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [paused, pause] = useState(false);
  const [cycle, replay] = useState(0);
  return (
    <section className={'horizon' + (paused ? ' freeze' : '')}>
      <div className="sky" aria-hidden="true">
        <svg viewBox="0 0 1440 680" preserveAspectRatio="none">
          {Array.from({ length: 40 }, (_, i) => (
            <path
              key={i}
              d={`M -30 ${490 + i * 5} C 400 ${780 - i * 4} 680 ${290 + i * 10} 1010 ${460 + i * 3} S 1400 ${420 - i * 7} 1500 ${330 - i * 6}`}
              fill="none"
              stroke="currentColor"
              strokeWidth=".8"
            />
          ))}
        </svg>
      </div>
      <div className="horizon-inner">
        <div className="intro">
          <div className="release">
            <span /> BRIEFREADY 2.0 <i /> PROJECT STUDIO
          </div>
          <h1>
            Every great
            <br />
            project begins
            <br />
            with <em>clarity.</em>
          </h1>
          <p>
            Turn messy client messages into a clear brief, a checklist and the right questions to
            ask next.
          </p>
          <div className="hero-actions">
            <button onClick={() => navigate('/workspace')}>
              Get Started <ArrowUpRight size={19} />
            </button>
            <button onClick={example}>
              <Play size={15} /> Try Example
            </button>
          </div>
          <button
            className="discover-link"
            onClick={() => window.dispatchEvent(new Event('briefready-discover'))}
          >
            <Sparkles size={16} /> Explore an idea with BriefBuddy <span>→</span>
          </button>
        </div>
        <div className="prism">
          <div key={cycle} className="stage" aria-hidden="true">
            <div className="star-field">
              {Array.from({ length: 90 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: ((i * 73) % 101) + '%',
                    top: ((i * i * 13) % 97) + '%',
                    animationDelay: -(i % 7) * 0.4 + 's',
                  }}
                />
              ))}
            </div>
            <div className="orbit" />
            <div className="orbit second" />
            <div className="scene">
              <div className="crystal">
                {['front', 'back', 'top', 'base', 'left', 'right'].map((s) => (
                  <div key={s} className={'pane ' + s} />
                ))}
                <div className="sheets">
                  {[-1, 0, 1].map((n) => (
                    <div
                      className="sheet"
                      key={n}
                      style={{ transform: 'translateZ(' + n * 28 + 'px)' }}
                    >
                      <FileText size="28%" />
                      <b />
                      <b />
                      <b />
                      <b />
                      <b />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="raw">
              <MessageSquareText size={18} /> “Two pages, maybe booking…”
            </div>
            {[
              [Check, 'Confirmed', '2 pages'],
              [CircleHelp, 'Unclear', 'Booking'],
              [AlertCircle, 'Missing', 'Budget'],
            ].map(([Icon, label, detail], i) => (
              <div key={i} className={'signal sig' + i}>
                <span>
                  <Icon size={17} />
                </span>
                <div>
                  <b>{String(label)}</b>
                  <small>{String(detail)}</small>
                </div>
              </div>
            ))}
          </div>
          <div className="prism-controls">
            <span>DEMO</span> Message → Evidence → Brief
            {!reduced && (
              <>
                <button
                  aria-label={paused ? 'Play cube animation' : 'Pause cube animation'}
                  onClick={() => pause(!paused)}
                >
                  {paused ? <Play size={14} /> : <Pause size={14} />}
                </button>
                <button
                  aria-label="Restart cube animation"
                  onClick={() => {
                    pause(false);
                    replay(cycle + 1);
                  }}
                >
                  <RotateCcw size={14} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
