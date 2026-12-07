/** Hand-built vector diagrams. They inherit text colour, so they suit both themes. */
import type { ReactNode } from 'react'
import type { DiagramId } from '@/types'

const INK = 'currentColor'
const ACCENT = 'var(--accent)'

const T = ({ x, y, children, anchor = 'middle', italic }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; italic?: boolean }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={12} fill={INK} stroke="none" fontStyle={italic ? 'italic' : undefined}>
    {children}
  </text>
)

const Arrow = ({ x1, y1, x2, y2, color = INK }: { x1: number; y1: number; x2: number; y2: number; color?: string }) => {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const head = (off: number) => `${x2 - 8 * Math.cos(a + off)},${y2 - 8 * Math.sin(a + off)}`
  return (
    <g stroke={color}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={2} />
      <polygon points={`${x2},${y2} ${head(0.45)} ${head(-0.45)}`} fill={color} strokeWidth={1} />
    </g>
  )
}

function parabola() {
  const X = (x: number) => 40 + x * 36
  const Y = (y: number) => 150 - y * 17
  const points = Array.from({ length: 65 }, (_, i) => {
    const x = -0.2 + i * 0.1
    return `${X(x)},${Y(x * x - 6 * x + 5)}`
  }).join(' ')
  return (
    <>
      <Arrow x1={20} y1={Y(0)} x2={300} y2={Y(0)} />
      <Arrow x1={X(0)} y1={236} x2={X(0)} y2={14} />
      <polyline points={points} stroke={ACCENT} strokeWidth={2.2} />
      {[1, 3, 5].map((x) => (
        <g key={x}>
          <line x1={X(x)} y1={Y(0) - 3} x2={X(x)} y2={Y(0) + 3} />
          <T x={X(x)} y={Y(0) + 16}>{x}</T>
        </g>
      ))}
      <line x1={X(0) - 3} y1={Y(5)} x2={X(0) + 3} y2={Y(5)} />
      <T x={X(0) - 10} y={Y(5) + 4} anchor="end">5</T>
      <T x={308} y={Y(0) + 4} italic>x</T>
      <T x={X(0) + 12} y={18} italic>y</T>
    </>
  )
}

function triangle() {
  return (
    <>
      <polygon points="30,180 148,29 294,180" strokeWidth={1.8} />
      <path d="M60,180 A30,30 0 0,0 48.5,156.4" />
      <T x={76} y={168}>52°</T>
      <T x={18} y={186}>A</T>
      <T x={148} y={20}>B</T>
      <T x={308} y={186}>C</T>
      <T x={72} y={98}>8 cm</T>
      <T x={162} y={197}>11 cm</T>
    </>
  )
}

function elevation() {
  return (
    <>
      <line x1={14} y1={180} x2={306} y2={180} strokeWidth={1.5} />
      <line x1={270} y1={180} x2={270} y2={30} strokeWidth={5} />
      <line x1={30} y1={180} x2={270} y2={30} stroke={ACCENT} strokeDasharray="5 4" strokeWidth={1.6} />
      <path d="M72,180 A42,42 0 0,0 65.6,157.7" />
      <path d="M258,180 V168 H270" />
      <T x={92} y={170}>32°</T>
      <T x={150} y={198}>40 m</T>
      <T x={284} y={108} italic>h</T>
      <circle cx={30} cy={180} r={3.5} fill={INK} />
    </>
  )
}

function battery(x: number, y: number) {
  return (
    <g>
      <line x1={x} y1={y - 14} x2={x} y2={y + 14} />
      <line x1={x + 10} y1={y - 7} x2={x + 10} y2={y + 7} strokeWidth={4} />
      <T x={x - 8} y={y - 14}>+</T>
    </g>
  )
}

const resistor = (x: number, y: number, label: string) => (
  <g>
    <rect x={x - 28} y={y - 10} width={56} height={20} strokeWidth={1.6} fill="var(--surface)" />
    <T x={x} y={y - 18}>{label}</T>
  </g>
)

function circuitSeries() {
  return (
    <>
      <path d="M155,170 H40 V50 H280 V170 H165" />
      {battery(155, 170)}
      {resistor(110, 50, '4.0 Ω')}
      {resistor(210, 50, '12 Ω')}
      <T x={160} y={198}>6.0 V</T>
    </>
  )
}

function circuitParallel() {
  return (
    <>
      <path d="M155,180 H40 V45 H280 V180 H165" />
      <path d="M40,105 H280" />
      {battery(155, 180)}
      {resistor(160, 45, '4.0 Ω')}
      {resistor(160, 105, '12 Ω')}
      <circle cx={40} cy={105} r={3.5} fill={INK} />
      <circle cx={280} cy={105} r={3.5} fill={INK} />
      <T x={160} y={208}>6.0 V</T>
    </>
  )
}

function forces() {
  return (
    <>
      <circle cx={160} cy={96} r={12} />
      <path d="M160,108 v30 M160,138 l-14,22 M160,138 l14,22 M136,118 l24,-6 l24,6" />
      <Arrow x1={160} y1={80} x2={160} y2={26} color={ACCENT} />
      <Arrow x1={160} y1={164} x2={160} y2={228} />
      <T x={170} y={44} anchor="start">air resistance</T>
      <T x={170} y={216} anchor="start">weight</T>
    </>
  )
}

function velocityTime() {
  const X = (t: number) => 46 + t * 3.5
  const Y = (v: number) => 170 - v * 8.6
  return (
    <>
      <Arrow x1={X(0)} y1={Y(0)} x2={310} y2={Y(0)} />
      <Arrow x1={X(0)} y1={Y(0)} x2={X(0)} y2={16} />
      <polyline points={`${X(0)},${Y(0)} ${X(20)},${Y(15)} ${X(60)},${Y(15)} ${X(70)},${Y(0)}`} stroke={ACCENT} strokeWidth={2.2} />
      <path d={`M${X(0)},${Y(15)} H${X(20)} V${Y(0)} M${X(60)},${Y(15)} V${Y(0)}`} strokeDasharray="3 4" opacity={0.5} />
      {[0, 20, 60, 70].map((t) => (
        <T key={t} x={X(t)} y={Y(0) + 16}>{t}</T>
      ))}
      <T x={X(0) - 8} y={Y(15) + 4} anchor="end">15</T>
      <T x={178} y={206}>time / s</T>
      <text x={14} y={96} fontSize={12} fill={INK} stroke="none" textAnchor="middle" transform="rotate(-90 14 96)">speed / m/s</text>
    </>
  )
}

function circle() {
  return (
    <>
      <circle cx={160} cy={115} r={90} strokeWidth={1.6} />
      <path d="M80.5,157.3 L160,115 L239.5,157.3 M80.5,157.3 L152,25.4 L239.5,157.3" />
      <path d="M142.3,124.4 A20,20 0 0,0 177.7,124.4" />
      <circle cx={160} cy={115} r={3} fill={INK} />
      <T x={160} y={106}>O</T>
      <T x={160} y={150}>124°</T>
      <T x={68} y={168}>A</T>
      <T x={252} y={168}>B</T>
      <T x={150} y={17}>C</T>
    </>
  )
}

function gates() {
  return (
    <>
      <path d="M40,40 H90 M40,80 H90" />
      <path d="M90,28 H112 A32,32 0 0,1 112,92 H90 Z" strokeWidth={1.8} />
      <path d="M144,60 H170 V94 H201 M40,142 H170 V128 H201" />
      <path d="M192,78 C222,78 244,92 256,111 C244,130 222,144 192,144 C206,122 206,100 192,78 Z" strokeWidth={1.8} />
      <path d="M256,111 H292" />
      <T x={28} y={44}>A</T>
      <T x={28} y={84}>B</T>
      <T x={28} y={146}>C</T>
      <T x={304} y={115}>X</T>
    </>
  )
}

function electrolysisCell() {
  return (
    <>
      <path d="M70,86 V190 Q70,204 84,204 H236 Q250,204 250,190 V86" strokeWidth={1.8} />
      <path d="M72,120 H248" stroke={ACCENT} />
      <rect x={104} y={72} width={14} height={104} fill="var(--sunken)" />
      <rect x={202} y={72} width={14} height={104} fill="var(--sunken)" />
      <path d="M111,72 V34 H148 M172,34 H209 V72" />
      {battery(155, 34)}
      <T x={178} y={22} anchor="start">−</T>
      <T x={98} y={66} anchor="end">anode (+)</T>
      <T x={222} y={66} anchor="start">cathode (−)</T>
      <T x={160} y={224}>molten lead(II) bromide</T>
    </>
  )
}

function wave() {
  const points = Array.from({ length: 121 }, (_, i) => `${30 + i * 2.2},${100 - 48 * Math.sin((i / 120) * Math.PI * 4)}`).join(' ')
  return (
    <>
      <path d="M30,100 H306" strokeDasharray="4 4" opacity={0.55} />
      <polyline points={points} stroke={ACCENT} strokeWidth={2.2} />
      <path d="M63,52 V24 M195,52 V24" opacity={0.55} />
      <Arrow x1={120} y1={30} x2={64} y2={30} />
      <Arrow x1={138} y1={30} x2={194} y2={30} />
      <T x={129} y={20}>0.40 m</T>
    </>
  )
}

function cylinder() {
  return (
    <>
      <ellipse cx={150} cy={48} rx={70} ry={20} strokeWidth={1.6} />
      <path d="M80,48 V172 M220,48 V172" strokeWidth={1.6} />
      <path d="M80,172 A70,20 0 0,0 220,172" strokeWidth={1.6} />
      <path d="M80,172 A70,20 0 0,1 220,172" strokeDasharray="4 4" opacity={0.6} />
      <path d="M150,48 H220" stroke={ACCENT} strokeWidth={1.6} />
      <circle cx={150} cy={48} r={2.5} fill={INK} />
      <T x={186} y={41}>3.5 cm</T>
      <path d="M244,48 V172 M237,48 H251 M237,172 H251" />
      <T x={254} y={114} anchor="start">12 cm</T>
    </>
  )
}

const DIAGRAMS: Record<DiagramId, { view: string; draw: () => ReactNode; alt: string }> = {
  parabola: { view: '0 0 320 240', draw: parabola, alt: 'Graph of y = x squared minus 6x plus 5, crossing the x-axis at 1 and 5 and the y-axis at 5' },
  'sine-triangle': { view: '0 0 320 204', draw: triangle, alt: 'Triangle ABC with AB 8 cm, AC 11 cm and angle A 52 degrees' },
  elevation: { view: '0 0 320 204', draw: elevation, alt: 'A tower seen from 40 m away at an angle of elevation of 32 degrees' },
  'circuit-series': { view: '0 0 320 204', draw: circuitSeries, alt: 'A 6.0 V battery with 4.0 ohm and 12 ohm resistors in series' },
  'circuit-parallel': { view: '0 0 320 214', draw: circuitParallel, alt: 'A 6.0 V battery with 4.0 ohm and 12 ohm resistors in parallel' },
  'forces-falling': { view: '0 0 320 240', draw: forces, alt: 'A falling skydiver with air resistance acting upwards and weight downwards' },
  'velocity-time': { view: '0 0 320 212', draw: velocityTime, alt: 'Speed-time graph rising to 15 m/s at 20 s, constant until 60 s, then falling to zero at 70 s' },
  'circle-centre': { view: '0 0 320 214', draw: circle, alt: 'Circle with centre O and points A, B, C on the circumference; angle AOB is 124 degrees' },
  'logic-gates': { view: '0 0 320 164', draw: gates, alt: 'Inputs A and B enter an AND gate; its output and input C enter an OR gate giving X' },
  electrolysis: { view: '0 0 320 230', draw: electrolysisCell, alt: 'Electrolysis cell with an anode and a cathode in molten lead(II) bromide' },
  wave: { view: '0 0 320 162', draw: wave, alt: 'A transverse wave with one wavelength of 0.40 m marked' },
  cylinder: { view: '0 0 320 204', draw: cylinder, alt: 'A cylinder of radius 3.5 cm and height 12 cm' },
}

export function Diagram({ id, className }: { id: DiagramId; className?: string }) {
  const d = DIAGRAMS[id]
  return (
    <svg
      viewBox={d.view}
      role="img"
      aria-label={d.alt}
      className={className ?? 'mx-auto w-full max-w-[340px]'}
      fill="none"
      stroke={INK}
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {d.draw()}
    </svg>
  )
}
