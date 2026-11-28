/**
 * High-resolution SVG and stock imagery for the TiltedGridHero cylindrical stream.
 * Faithfully mirrors the 5 InterviewAI telemetry & preview cards from the user's reference.
 */

function encodeSvg(svgString: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

// 1. Adaptive AI Question Card
export const CARD_AI_QUESTION = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270" fill="none">
  <rect width="480" height="270" rx="24" fill="#FFFFFF"/>
  <rect x="1" y="1" width="478" height="268" rx="23" stroke="#E2E8F0" stroke-width="2"/>
  
  <!-- Header -->
  <circle cx="36" cy="36" r="5" fill="#10B981"/>
  <text x="48" y="40" fill="#334155" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" letter-spacing="0.5">ADAPTIVE AI QUESTION</text>
  
  <rect x="390" y="24" width="58" height="24" rx="12" fill="#E0F2FE"/>
  <text x="419" y="40" fill="#0879C9" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="900" text-anchor="middle">Q2 / 5</text>
  
  <line x1="28" y1="58" x2="452" y2="58" stroke="#F1F5F9" stroke-width="1.5"/>
  
  <!-- Question Body -->
  <text x="32" y="98" fill="#0F172A" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="800" line-height="24">
    <tspan x="32" dy="0">&#x201C;How do you optimize database query</tspan>
    <tspan x="32" dy="26">indexing when handling high-write burst</tspan>
    <tspan x="32" dy="26">traffic?&#x201D;</tspan>
  </text>
  
  <!-- Tags -->
  <g transform="translate(32, 195)">
    <rect x="0" y="0" width="94" height="28" rx="8" fill="#F1F5F9"/>
    <text x="47" y="18" fill="#475569" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" text-anchor="middle">PostgreSQL</text>
    
    <rect x="104" y="0" width="76" height="28" rx="8" fill="#F1F5F9"/>
    <text x="142" y="18" fill="#475569" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" text-anchor="middle">B-Trees</text>
    
    <rect x="190" y="0" width="145" height="28" rx="8" fill="#F1F5F9"/>
    <text x="262" y="18" fill="#475569" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" text-anchor="middle">Write Amplification</text>
  </g>
</svg>
`);

// 2. Resume Intelligence Match Card (Deep Navy)
export const CARD_RESUME_MATCH = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270" fill="none">
  <rect width="480" height="270" rx="24" fill="#092C4C"/>
  <rect x="1" y="1" width="478" height="268" rx="23" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
  
  <!-- Icon & Title -->
  <rect x="32" y="28" width="40" height="40" rx="12" fill="#0879C9"/>
  <path d="M46 42h12M46 48h8M46 54h10" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
  
  <text x="84" y="44" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="800">Resume Match</text>
  <text x="84" y="62" fill="#93C5FD" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="600">Staff Backend Profile</text>
  
  <rect x="390" y="32" width="58" height="32" rx="16" fill="#C7FF4D"/>
  <text x="419" y="53" fill="#092C4C" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="900" text-anchor="middle">94%</text>
  
  <!-- Progress Section -->
  <text x="32" y="116" fill="#93C5FD" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600">System Architecture</text>
  <text x="448" y="116" fill="#C7FF4D" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" text-anchor="end">Strong</text>
  
  <rect x="32" y="130" width="416" height="12" rx="6" fill="rgba(255,255,255,0.15)"/>
  <rect x="32" y="130" width="391" height="12" rx="6" fill="#C7FF4D"/>
  
  <!-- Skills Footer -->
  <rect x="32" y="172" width="416" height="64" rx="14" fill="rgba(255,255,255,0.06)"/>
  <text x="48" y="198" fill="#93C5FD" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" letter-spacing="0.5">VERIFIED CANDIDATE SKILLS</text>
  <text x="48" y="222" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600">Distributed Systems, Concurrency, Redis, Go, High-Throughput</text>
</svg>
`);

// 3. Live Mock Session Card with Audio Waveform
export const CARD_LIVE_MOCK = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270" fill="none">
  <rect width="480" height="270" rx="24" fill="#FFFFFF"/>
  <rect x="1" y="1" width="478" height="268" rx="23" stroke="#E2E8F0" stroke-width="2"/>
  
  <!-- Header -->
  <rect x="32" y="24" width="38" height="38" rx="12" fill="#0F172A"/>
  <path d="M44 38h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H44a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM56 41l6-3v10l-6-3" fill="#C7FF4D"/>
  
  <text x="80" y="40" fill="#0F172A" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="800">Live Mock Session</text>
  <text x="80" y="56" fill="#64748B" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="500">Webcam &amp; Audio Telemetry Active</text>
  
  <rect x="390" y="28" width="58" height="24" rx="12" fill="#ECFDF5"/>
  <circle cx="402" cy="40" r="4" fill="#10B981"/>
  <text x="424" y="44" fill="#047857" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="800">LIVE</text>
  
  <!-- Waveform Box -->
  <rect x="32" y="78" width="416" height="120" rx="16" fill="#0F172A"/>
  
  <text x="48" y="104" fill="#10B981" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700">Speaking Pacing: 138 WPM</text>
  <text x="432" y="104" fill="#94A3B8" font-family="monospace" font-size="12" font-weight="600" text-anchor="end">00:04:12</text>
  
  <!-- Simulated Audio Bars -->
  <g transform="translate(48, 120)">
    <rect x="0" y="25" width="6" height="35" rx="3" fill="#0879C9"/>
    <rect x="14" y="15" width="6" height="55" rx="3" fill="#0B8FD8"/>
    <rect x="28" y="5" width="6" height="75" rx="3" fill="#12A9E8"/>
    <rect x="42" y="30" width="6" height="25" rx="3" fill="#0879C9"/>
    <rect x="56" y="0" width="6" height="85" rx="3" fill="#C7FF4D"/>
    <rect x="70" y="12" width="6" height="61" rx="3" fill="#C7FF4D"/>
    <rect x="84" y="28" width="6" height="29" rx="3" fill="#12A9E8"/>
    <rect x="98" y="10" width="6" height="65" rx="3" fill="#12A9E8"/>
    <rect x="112" y="0" width="6" height="85" rx="3" fill="#C7FF4D"/>
    <rect x="126" y="20" width="6" height="45" rx="3" fill="#0879C9"/>
    <rect x="140" y="32" width="6" height="21" rx="3" fill="#0879C9"/>
    <rect x="154" y="5" width="6" height="75" rx="3" fill="#C7FF4D"/>
    <rect x="168" y="15" width="6" height="55" rx="3" fill="#12A9E8"/>
    <rect x="182" y="28" width="6" height="29" rx="3" fill="#0B8FD8"/>
    <rect x="196" y="8" width="6" height="69" rx="3" fill="#C7FF4D"/>
    <rect x="210" y="22" width="6" height="41" rx="3" fill="#0879C9"/>
    <rect x="224" y="35" width="6" height="15" rx="3" fill="#0879C9"/>
    <rect x="238" y="12" width="6" height="61" rx="3" fill="#12A9E8"/>
    <rect x="252" y="0" width="6" height="85" rx="3" fill="#C7FF4D"/>
    <rect x="266" y="18" width="6" height="49" rx="3" fill="#C7FF4D"/>
    <rect x="280" y="28" width="6" height="29" rx="3" fill="#12A9E8"/>
    <rect x="294" y="10" width="6" height="65" rx="3" fill="#12A9E8"/>
    <rect x="308" y="2" width="6" height="81" rx="3" fill="#C7FF4D"/>
    <rect x="322" y="24" width="6" height="37" rx="3" fill="#0879C9"/>
    <rect x="336" y="30" width="6" height="25" rx="3" fill="#0879C9"/>
    <rect x="350" y="15" width="6" height="55" rx="3" fill="#12A9E8"/>
    <rect x="364" y="25" width="6" height="35" rx="3" fill="#0B8FD8"/>
    <rect x="378" y="35" width="6" height="15" rx="3" fill="#0879C9"/>
  </g>
  
  <!-- Footer -->
  <text x="36" y="235" fill="#475569" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700">MediaPipe Gaze: Center Focus</text>
  <text x="444" y="235" fill="#059669" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="800" text-anchor="end">0 Filler Words Detected</text>
</svg>
`);

// 4. Evaluation Report Card (Lime Accent)
export const CARD_EVAL_REPORT = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270" fill="none">
  <rect width="480" height="270" rx="24" fill="#C7FF4D"/>
  <rect x="1" y="1" width="478" height="268" rx="23" stroke="rgba(0,0,0,0.12)" stroke-width="2"/>
  
  <!-- Header -->
  <text x="36" y="44" fill="#092C4C" opacity="0.7" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="900" letter-spacing="1">EVALUATION REPORT</text>
  
  <path d="M430 36l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7z" fill="#092C4C"/>
  
  <!-- Big Score -->
  <text x="36" y="118" fill="#092C4C" font-family="system-ui, -apple-system, sans-serif" font-size="64" font-weight="900" letter-spacing="-2">88</text>
  <text x="120" y="112" fill="#092C4C" opacity="0.6" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="800">/ 100</text>
  
  <text x="36" y="146" fill="#092C4C" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="800">Senior Readiness Rating</text>
  
  <!-- Quote Box -->
  <rect x="32" y="168" width="416" height="72" rx="14" fill="rgba(9,44,76,0.1)"/>
  <text x="48" y="198" fill="#092C4C" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700">
    <tspan x="48" dy="0">&#x201C;Excellent STAR structured breakdown with clear</tspan>
    <tspan x="48" dy="20">engineering trade-offs and latency considerations.&#x201D;</tspan>
  </text>
</svg>
`);

// 5. Speech Intelligence Card
export const CARD_SPEECH_INTELLIGENCE = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270" fill="none">
  <rect width="480" height="270" rx="24" fill="#FFFFFF"/>
  <rect x="1" y="1" width="478" height="268" rx="23" stroke="#E2E8F0" stroke-width="2"/>
  
  <!-- Header -->
  <rect x="32" y="24" width="36" height="36" rx="10" fill="#E0F2FE"/>
  <circle cx="50" cy="42" r="8" stroke="#0879C9" stroke-width="2.5" fill="none"/>
  
  <text x="78" y="44" fill="#0F172A" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" letter-spacing="0.5">SPEECH INTELLIGENCE</text>
  
  <circle cx="432" cy="42" r="10" fill="#ECFDF5"/>
  <path d="M428 42l3 3 6-6" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  
  <line x1="28" y1="72" x2="452" y2="72" stroke="#F1F5F9" stroke-width="1.5"/>
  
  <!-- Metrics Rows -->
  <g transform="translate(32, 96)">
    <text x="0" y="0" fill="#475569" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600">Technical Clarity</text>
    <text x="416" y="0" fill="#0F172A" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="900" text-anchor="end">92%</text>
    
    <text x="0" y="36" fill="#475569" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600">Filler Word Rate</text>
    <text x="416" y="36" fill="#059669" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="900" text-anchor="end">0.8% (Optimal)</text>
    
    <text x="0" y="72" fill="#475569" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600">Eye Contact Alignment</text>
    <text x="416" y="72" fill="#0879C9" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="900" text-anchor="end">90%</text>
  </g>
  
  <!-- Footer -->
  <text x="32" y="235" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="500">
    Powered by Web Speech API &amp; MediaPipe Tasks Vision
  </text>
</svg>
`);

// Curated array of cards looping along the cylindrical curve
export const HERO_CYLINDER_CARDS = [
  {
    src: CARD_AI_QUESTION,
    alt: "Adaptive AI Technical Question preview with PostgreSQL tags",
  },
  {
    src: CARD_RESUME_MATCH,
    alt: "Staff Backend Resume Match score and skill extraction",
  },
  {
    src: CARD_LIVE_MOCK,
    alt: "Live Mock Session interface with vocal pacing waveform",
  },
  {
    src: CARD_EVAL_REPORT,
    alt: "Evaluation Report showing 88 out of 100 senior readiness score",
  },
  {
    src: CARD_SPEECH_INTELLIGENCE,
    alt: "Speech Intelligence telemetry showing 92 percent technical clarity",
  },
];

