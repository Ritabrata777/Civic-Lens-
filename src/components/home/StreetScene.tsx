// Original illustrated example. The lamp, road and taxi share the scroll timeline.
export function StreetScene() {
  return (
    <svg viewBox="0 0 540 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="cl-windows" width="39" height="53" patternUnits="userSpaceOnUse">
          <path fill="#121e44" d="M6 7h24v34H6z" /><path fill="#647fc5" d="M8 10h8v29H8zm11 0h9v29h-9z" />
          <path stroke="#0f2656" strokeWidth="3" d="M3 41h30M6 23h24" />
        </pattern>
        <radialGradient id="cl-glow"><stop stopColor="#fffde1"/><stop offset=".28" stopColor="#ffdb57" stopOpacity=".8"/><stop offset="1" stopColor="#ffc544" stopOpacity="0"/></radialGradient>
        <linearGradient id="cl-sky" x2="0" y2="1"><stop stopColor="#0a2159"/><stop offset="1" stopColor="#4584fa"/></linearGradient>
      </defs>
      <path fill="url(#cl-sky)" d="M0 0h540v430H0z"/>
      <circle cx="369" cy="74" r="30" fill="#fff4d0"/>
      <path stroke="#fff" strokeWidth="3" strokeDasharray="2 48 3 68" d="M20 45h450M80 79h420M30 106h510"/>
      <path fill="#25499b" d="M0 310V179h92v-49h50v63h42v-35h42v47h74v-62h68v40h91V80h81v230z"/>
      {[[-39,98,190],[139,205,88],[335,164,88],[418,97,151]].map(([x,y,w])=>(
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect width={w} height={320-y} fill="#354c89"/>
          <rect x="5" y="10" width={w-10} height={320-y-10} fill="url(#cl-windows)"/>
          <path stroke="#132552" strokeWidth="10" d={`M-5 0h${w+10}M0 57h${w}`}/>
          <path fill="#f6b568" d="M13 11h17v26H13zm39 53h17v27H52z"/>
        </g>
      ))}
      <path d="M0 27Q136 158 540 65M0 56Q204 198 540 45" fill="none" stroke="#091c44" strokeWidth="3"/>
      <path fill="#0b2147" d="M0 300h540v130H0z"/>
      <path stroke="#c2cfed" strokeWidth="9" strokeDasharray="36 8" d="M0 311h540"/>
      <path stroke="#839ace" strokeWidth="5" strokeDasharray="66 38" d="M0 391h540"/>
      <path d="M209 322V133q0-31 31-31h48" fill="none" stroke="#091532" strokeWidth="10"/>
      <path fill="#091532" d="M192 325l8-54h18l7 54zm62-202q24-48 58 0z"/>
      <g className="lamp-on">
        <path fill="#ffda6b" opacity=".34" d="M266 121L134 333h300L301 121z"/>
        <ellipse cx="284" cy="333" rx="151" ry="20" fill="#fff095" opacity=".45"/>
        <circle cx="284" cy="124" r="114" fill="url(#cl-glow)"/>
        <rect x="261" y="120" width="45" height="8" rx="4" fill="#fffde5"/>
      </g>
      <g className="city-cab" stroke="#0a1634" strokeWidth="4" strokeLinejoin="round">
        <path fill="#ffbf19" d="M5 61V40l20-7 20-26q6-9 24-9h36q15 0 20 9l15 23 31 6q12 2 12 26z"/>
        <path fill="#253e70" d="M38 31L54 7h21v24zm46 0V7h19q12 0 23 24z"/>
        <path stroke="#2367bf" strokeWidth="7" d="M7 47h174"/>
        <path stroke="#fff4bd" strokeWidth="8" d="M171 42h9"/>
        {[40,146].map(x=><g key={x}><circle cx={x} cy="61" r="17" fill="#11182a"/><circle cx={x} cy="61" r="9" fill="#f5eee0"/></g>)}
      </g>
    </svg>
  );
}
