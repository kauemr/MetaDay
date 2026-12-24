import React from 'react';

const SceneShell = ({ children, className = '' }) => (
  <div className={`md-scene md-scene-${className}`} aria-hidden="true">
    <div className="md-scene-light" />
    <svg viewBox="0 0 560 340" preserveAspectRatio="xMidYMid meet" shapeRendering="geometricPrecision" textRendering="geometricPrecision" role="presentation" focusable="false">{children}</svg>
    <div className="md-scene-floor" />
  </div>
);

function HydrationScene({ percent = 45 }) {
  return <SceneShell className="hydration">
    <defs>
      <linearGradient id="h-skin" x2="1" y2="1"><stop stopColor="#f5c9a6"/><stop offset=".48" stopColor="#d99570"/><stop offset="1" stopColor="#92563f"/></linearGradient>
      <linearGradient id="h-shirt" x2="1" y2="1"><stop stopColor="#75d99a"/><stop offset=".5" stopColor="#258451"/><stop offset="1" stopColor="#123e2a"/></linearGradient>
      <linearGradient id="h-glass" x2="1"><stop stopColor="#e7fff7" stopOpacity=".28"/><stop offset=".45" stopColor="#a7f4e9" stopOpacity=".72"/><stop offset="1" stopColor="#4bafa0" stopOpacity=".22"/></linearGradient>
      <linearGradient id="h-water" x2="0" y2="1"><stop stopColor="#b8fff1"/><stop offset="1" stopColor="#39b8ae"/></linearGradient>
      <radialGradient id="h-skin-light" cx="30%" cy="20%"><stop stopColor="#fff0dc" stopOpacity=".96"/><stop offset=".36" stopColor="#f0b994" stopOpacity=".55"/><stop offset="1" stopColor="#d99570" stopOpacity="0"/></radialGradient>
      <linearGradient id="h-skin-shadow" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#6f4034" stopOpacity=".0"/><stop offset=".72" stopColor="#713f35" stopOpacity=".38"/><stop offset="1" stopColor="#4e302b" stopOpacity=".48"/></linearGradient>
      <linearGradient id="h-glass-rim" x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".95"/><stop offset=".45" stopColor="#d7fff5" stopOpacity=".28"/><stop offset="1" stopColor="#7dd8c9" stopOpacity=".08"/></linearGradient>
      <radialGradient id="h-glass-caustic"><stop stopColor="#fff" stopOpacity=".72"/><stop offset="1" stopColor="#b9fff2" stopOpacity="0"/></radialGradient>
      <filter id="h-shadow" x="-40%" y="-40%" width="180%" height="190%"><feGaussianBlur stdDeviation="9"/></filter>
    </defs>
    <ellipse cx="290" cy="294" rx="150" ry="22" fill="#020906" opacity=".55" filter="url(#h-shadow)"/>
    <g className="h-back-orbit"><ellipse cx="290" cy="170" rx="190" ry="126" fill="none" stroke="#65d995" strokeOpacity=".16" strokeWidth="1.5" strokeDasharray="3 12"/></g>
    <g className="h-person">
      <path d="M164 300c7-61 25-100 73-117 26-10 77-9 102 4 43 23 59 62 67 113H164Z" fill="url(#h-shirt)" stroke="#8ce8ad" strokeOpacity=".35" strokeWidth="2"/>
      <path d="M214 198c18 21 46 32 74 31 24-1 43-12 57-27l17 17c-22 34-51 50-83 50-34 0-66-18-83-48Z" fill="#b6f2c7" opacity=".14"/>
      <path d="M245 151c2 18 0 32-11 44 16 21 44 32 67 31 23-2 40-15 50-34-16-9-22-24-22-47Z" fill="url(#h-skin)"/>
      <path d="M244 159c8 19 21 30 39 35 22 7 44 0 60-15-8 26-29 44-57 46-24-1-43-12-58-30 10-12 15-22 16-36Z" fill="url(#h-skin-shadow)" opacity=".52"/>
      <path d="M238 104c3-40 34-63 70-57 34 6 49 37 42 72-5 27-25 53-49 55-32 3-65-31-63-70Z" fill="url(#h-skin)" stroke="#ffd8bd" strokeOpacity=".22" strokeWidth="2"/>
      <path d="M237 112c-8-36 5-71 37-83 31-12 69 2 82 34 5 12 5 26 1 40-8-16-18-25-34-31-18 17-47 24-79 22l-7 18Z" fill="#1c2822"/>
      <path d="M246 81c11-31 41-47 70-38 16 5 27 16 34 30-21-8-43-7-62 3-14 7-28 10-42 5Z" fill="#34443a"/>
      <path d="M303 127c9 4 18 3 25-2" fill="none" stroke="#6d3f34" strokeWidth="3" strokeLinecap="round"/>
      <path d="M327 143c7 3 13 2 18-2" fill="none" stroke="#9e5c4d" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M344 124c-4 5-6 10-5 15" fill="none" stroke="#9c5e4d" strokeWidth="2" strokeLinecap="round" opacity=".65"/>
      <path d="M303 111c5-3 10-3 15-1" fill="none" stroke="#593d35" strokeWidth="2.2" strokeLinecap="round"/>
      <circle cx="313" cy="113" r="2.4" fill="#252d28"/><circle cx="314" cy="112" r=".8" fill="#fff"/>
      <path d="M331 119c4-2 8-2 11 0" fill="none" stroke="#593d35" strokeWidth="2" strokeLinecap="round"/>
      <ellipse cx="287" cy="91" rx="48" ry="36" fill="url(#h-skin-light)" opacity=".58"/>
      <path d="M250 135c9 17 22 27 39 31" fill="none" stroke="#ffe2c8" strokeOpacity=".42" strokeWidth="3" strokeLinecap="round"/>
      <path d="M353 111c10 4 14 13 10 21-3 6-10 8-17 5" fill="none" stroke="#b87559" strokeWidth="5" strokeLinecap="round"/>
      <path d="M353 117c4-3 8-2 10 1" stroke="#f3c09e" strokeWidth="2" strokeLinecap="round"/>
      <path d="M199 230c29 17 59 22 87 20" stroke="#a5f0bd" strokeOpacity=".28" strokeWidth="3" fill="none"/>
    </g>
    <g className="h-drinking-arm">
      <path d="M351 215c22-7 40-3 53 13l38 39c11 11 8 28-5 35-11 6-22 2-31-8l-48-50-30 2-13-23Z" fill="url(#h-skin)" stroke="#ffd8bd" strokeOpacity=".28" strokeWidth="2"/>
      <path d="M427 264c8-7 19-5 25 2 6 8 4 19-4 25-8 6-18 4-24-4" fill="url(#h-skin)"/>
      <path d="M438 258c7-5 16-4 21 2" fill="none" stroke="#ffe0c6" strokeWidth="3" strokeLinecap="round"/>
    </g>
    <g className="h-glass-group">
      <path d="M410 90h48l-6 92c-1 10-8 16-18 16h-2c-10 0-17-6-18-16Z" fill="url(#h-glass)" stroke="#d9fff5" strokeWidth="3" strokeOpacity=".9"/>
      <path d="M416 133h37l-3 48c-1 7-5 11-13 11h-4c-8 0-12-4-13-11Z" fill="url(#h-water)" opacity=".92"/>
      <path d="M416 133c9 6 27 6 37 0" fill="none" stroke="#e6fff9" strokeWidth="2.5"/>
      <path d="M421 101l-3 70" stroke="#fff" strokeOpacity=".86" strokeWidth="4" strokeLinecap="round"/>
      <path d="M428 103l-2 47" stroke="#fff" strokeOpacity=".34" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M411 129c13 4 31 4 47 0" fill="none" stroke="url(#h-glass-rim)" strokeWidth="3"/>
      <ellipse cx="433" cy="169" rx="14" ry="24" fill="url(#h-glass-caustic)" opacity=".28"/>
      <path d="M447 108l-3 25" stroke="#fff" strokeOpacity=".42" strokeWidth="2" strokeLinecap="round"/>
      <ellipse cx="434" cy="91" rx="24" ry="5" fill="url(#h-glass-rim)" fillOpacity=".8" stroke="#fff" strokeOpacity=".9" strokeWidth="1.5"/>
      <ellipse cx="434" cy="91" rx="19" ry="2.2" fill="#f5fffb" fillOpacity=".5"/>
      <path d="M435 80c-7-10 8-14 1-24" stroke="#8cebd7" strokeWidth="3" fill="none" strokeLinecap="round" className="h-water-drop"/>
    </g>
    <g className="h-particles" fill="#a6f5d4"><circle cx="112" cy="116" r="3"/><circle cx="456" cy="224" r="4"/><circle cx="150" cy="213" r="2"/><circle cx="393" cy="65" r="2.5"/></g>
  </SceneShell>;
}

function HabitsScene({ completed = 2, total = 4 }) {
  return <SceneShell className="habits">
    <defs>
      <linearGradient id="b-cover" x2="1" y2="1"><stop stopColor="#6fe09a"/><stop offset=".45" stopColor="#27784b"/><stop offset="1" stopColor="#123b29"/></linearGradient>
      <linearGradient id="b-paper" x2="1" y2="1"><stop stopColor="#f5fff7"/><stop offset="1" stopColor="#b8d8c2"/></linearGradient>
      <linearGradient id="b-page" x2="0" y2="1"><stop stopColor="#fff"/><stop offset=".52" stopColor="#edf8ef"/><stop offset="1" stopColor="#c3ddca"/></linearGradient>
      <linearGradient id="b-leather" x2="1" y2="1"><stop stopColor="#9af0b3"/><stop offset=".35" stopColor="#3b9b60"/><stop offset="1" stopColor="#0c2c1c"/></linearGradient>
      <linearGradient id="b-page-edge" x2="0" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#9fc8aa"/></linearGradient>
      <filter id="b-shadow"><feGaussianBlur stdDeviation="9"/></filter>
    </defs>
    <ellipse cx="284" cy="291" rx="176" ry="22" fill="#020906" opacity=".55" filter="url(#b-shadow)"/>
    <g className="b-book" transform="translate(95 44)">
      <path d="M46 55 218 22l157 46-172 61Z" fill="#0a2418" opacity=".8" transform="translate(0 18)"/>
      <path d="M218 22 375 68v178l-157-54Z" fill="url(#b-paper)" stroke="#e4fff0" strokeWidth="2"/>
      <path d="M46 55 218 22v170L46 230Z" fill="url(#b-cover)" stroke="#a4eeb9" strokeOpacity=".6" strokeWidth="2"/>
      <path d="M50 60 214 29v7L54 68v151l-8 11Z" fill="url(#b-leather)" opacity=".7"/>
      <path d="M63 72 204 46" stroke="#e3ffe9" strokeOpacity=".42" strokeWidth="1.5"/>
      <path d="M57 66 211 38v142L57 208Z" fill="url(#b-page)" stroke="#d8efe0" strokeWidth="2"/>
      <path d="M228 38 364 78v143l-136-39Z" fill="#f4fff6" stroke="#d6eadb" strokeWidth="2"/>
      <path d="m232 44 126 37v131l-126-37Z" fill="none" stroke="url(#b-page-edge)" strokeWidth="2" opacity=".8"/>
      <path d="M218 24v168" stroke="#17452e" strokeWidth="7"/>
      <path d="M74 86 190 65M74 108 190 87M74 130 190 109" stroke="#a4c9af" strokeWidth="3" strokeLinecap="round"/>
      <g className="b-checks" stroke="#168d51" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="m244 98 8 8 15-19"/><path d="m244 137 8 8 15-19"/><path d="m244 176 8 8 15-19"/>
      </g>
      <g stroke="#a8cdb2" strokeWidth="3" strokeLinecap="round"><path d="M279 98h63"/><path d="M279 137h57"/><path d="M279 176h45"/></g>
      <path d="M58 56 218 25l153 45" stroke="#d1ffe0" strokeOpacity=".55" strokeWidth="2" fill="none"/>
      <g className="b-turn-page"><path d="M218 26 374 70v177L218 192Z" fill="url(#b-page)" stroke="#c8e3d0" strokeWidth="2"/><path d="M229 48 358 84" stroke="#a5cdb1" strokeWidth="3"/></g>
      <path d="M75 221 215 194l147 48" stroke="#9ce9b4" strokeOpacity=".35" strokeWidth="3" fill="none"/>
    </g>
    <g className="b-pencil" transform="translate(420 62) rotate(18)"><rect width="13" height="174" rx="6" fill="#d5a45d"/><path d="M0 12h13M0 161h13" stroke="#fff0ca" strokeWidth="3"/><path d="m0 174 6.5 18 6.5-18Z" fill="#e9c58a"/></g>
    <g className="b-floating-check"><circle cx="420" cy="260" r="25" fill="#1c7548" stroke="#8cf0b0" strokeWidth="2"/><path d="m408 260 8 8 16-18" fill="none" stroke="#dffff0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></g>
    <text x="280" y="318" textAnchor="middle" fill="#b8efc9" fontSize="11" letterSpacing="3">SEU PROGRESSO, UM DIA DE CADA VEZ</text>
  </SceneShell>;
}

function GoalsScene({ count = 2, goals = [] }) {
  return <SceneShell className="goals">
    <defs><linearGradient id="g-target" x2="1" y2="1"><stop stopColor="#9df2b7"/><stop offset="1" stopColor="#23764a"/></linearGradient><filter id="g-shadow"><feGaussianBlur stdDeviation="10"/></filter></defs>
    <ellipse cx="280" cy="290" rx="150" ry="20" fill="#020906" opacity=".5" filter="url(#g-shadow)"/>
    <g className="g-platform"><path d="M110 250 280 294l170-48-169-44Z" fill="#102c1e" stroke="#4b9f6d" strokeOpacity=".55"/><path d="m110 250 170 44v18l-170-44Z" fill="#17442d"/><path d="m280 294 170-48v18l-170 48Z" fill="#0b2117"/></g>
    <g className="g-stairs"><path d="M154 236v-35h48v-35h48v-35h48v-35h48v-35h48" fill="none" stroke="#4a9d69" strokeWidth="22" strokeLinejoin="round" opacity=".28"/><path d="M154 236v-35h48v-35h48v-35h48v-35h48v-35h48" fill="none" stroke="url(#g-target)" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/></g>
    <g className="g-ring" transform="translate(278 116)"><ellipse rx="75" ry="75" fill="#133b27" stroke="#72d995" strokeWidth="8"/><ellipse rx="53" ry="53" fill="#0d2519" stroke="#a1f0b8" strokeWidth="7"/><ellipse rx="30" ry="30" fill="#1d6941" stroke="#d2ffe0" strokeWidth="5"/><circle r="10" fill="#eaffef"/></g>
    <g className="g-arrow"><path d="m278 117 88-91" stroke="#e5ffd9" strokeWidth="7" strokeLinecap="round"/><path d="m340 25 28 1-1 28" stroke="#e5ffd9" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none"/></g>
    <g className="g-flag"><path d="M380 56V15" stroke="#d9fce4" strokeWidth="4"/><path d="M382 17h52l-14 16 14 16h-52Z" fill="#65d995" stroke="#d9ffe7" strokeWidth="2"/></g>
    <circle cx="150" cy="90" r="4" fill="#b8ffd0"/><circle cx="424" cy="200" r="3" fill="#b8ffd0"/>
    <g className="g-goal-labels">{goals.slice(0, 3).map((goal, index) => <g className={`g-goal-label g-goal-label-${index + 1}`} key={goal.id || goal.title || index} transform={`translate(${index === 1 ? 300 : index === 2 ? 52 : 58} ${index === 1 ? 236 : index === 2 ? 48 : 26})`}><rect width="168" height="34" rx="10" fill="#0c2418" fillOpacity=".96" stroke="#8ce9a9" strokeOpacity=".7"/><circle cx="17" cy="17" r="5" fill="#78dfa0"/><text x="30" y="21" fill="#eaffef" fontSize="11" fontWeight="600">{String(goal.title || goal.name || "Meta").slice(0, 19)}</text></g>)}</g>
  </SceneShell>;
}

function PlannerScene() {
  return <SceneShell className="planner">
    <defs><linearGradient id="p-board" x2="1" y2="1"><stop stopColor="#4cbd79"/><stop offset="1" stopColor="#123d29"/></linearGradient><linearGradient id="p-paper" x2="0" y2="1"><stop stopColor="#f9fff9"/><stop offset="1" stopColor="#c7e3ce"/></linearGradient><filter id="p-shadow"><feGaussianBlur stdDeviation="10"/></filter></defs>
    <ellipse cx="280" cy="285" rx="176" ry="22" fill="#020906" opacity=".55" filter="url(#p-shadow)"/>
    <g className="p-calendar" transform="translate(128 38) rotate(-5 150 120)">
      <path d="M24 24 285 5l40 34v205L24 262Z" fill="#071c12" opacity=".75" transform="translate(0 12)"/>
      <path d="M24 24 285 5l40 34v205L24 262Z" fill="url(#p-board)" stroke="#91e9ac" strokeWidth="2"/>
      <path d="M39 48 284 31v184L39 233Z" fill="url(#p-paper)" stroke="#effff2" strokeWidth="2"/>
      <path d="M39 48 284 31v39L39 88Z" fill="#1d7044"/>
      <text x="57" y="74" fill="#eaffef" fontSize="17" fontWeight="700" letterSpacing="2">PLANO DO DIA</text>
      <g stroke="#a4c9ad" strokeWidth="2"><path d="M58 113h195M58 150h195M58 187h195"/></g>
      <g fill="#18834d"><rect x="58" y="96" width="13" height="13" rx="3"/><rect x="58" y="133" width="13" height="13" rx="3"/><rect x="58" y="170" width="13" height="13" rx="3"/></g>
      <g stroke="#fff" strokeWidth="2.5" fill="none"><path d="m61 102 3 3 5-7"/><path d="m61 139 3 3 5-7"/></g>
      <g stroke="#b1cdb8" strokeWidth="4" strokeLinecap="round"><path d="M83 102h102"/><path d="M83 139h124"/><path d="M83 176h86"/></g>
      <path d="M285 6v29l40 4" fill="none" stroke="#c4f4d0" strokeWidth="2"/>
      <g className="p-page-flip"><path d="M164 47 284 31v184l-120 9Z" fill="#edf9ef" stroke="#d0e8d6" strokeWidth="2"/><path d="M180 83h80M180 117h80M180 151h65" stroke="#a8cbb1" strokeWidth="3"/></g>
    </g>
    <g className="p-clock"><circle cx="408" cy="222" r="34" fill="#103a26" stroke="#77d99a" strokeWidth="3"/><path d="M408 201v22l15 9" fill="none" stroke="#e6ffed" strokeWidth="4" strokeLinecap="round"/></g>
    <g className="p-sparkles" fill="#b8f8cc"><path d="m91 82 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z"/><path d="m446 92 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"/></g>
  </SceneShell>;
}

function EvolutionScene() {
  return <SceneShell className="evolution">
    <defs><linearGradient id="e-bar" x2="0" y2="1"><stop stopColor="#a0f0b7"/><stop offset="1" stopColor="#1e7748"/></linearGradient><filter id="e-shadow"><feGaussianBlur stdDeviation="10"/></filter></defs>
    <ellipse cx="280" cy="286" rx="178" ry="20" fill="#020906" opacity=".5" filter="url(#e-shadow)"/>
    <g className="e-chart" transform="translate(88 42)">
      <path d="M35 228 380 228" stroke="#9beab1" strokeOpacity=".5" strokeWidth="2"/>
      <path d="M35 34v194" stroke="#9beab1" strokeOpacity=".3" strokeWidth="2"/>
      <g className="e-bars"><rect x="70" y="164" width="40" height="64" rx="8" fill="url(#e-bar)"/><rect x="132" y="139" width="40" height="89" rx="8" fill="url(#e-bar)"/><rect x="194" y="112" width="40" height="116" rx="8" fill="url(#e-bar)"/><rect x="256" y="77" width="40" height="151" rx="8" fill="url(#e-bar)"/><rect x="318" y="38" width="40" height="190" rx="8" fill="url(#e-bar)"/></g>
      <path className="e-line" d="m90 153 62-26 62-27 62-34 62-33" fill="none" stroke="#e2ffe8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <g fill="#eaffef" stroke="#2b9259" strokeWidth="4"><circle cx="90" cy="153" r="7"/><circle cx="152" cy="127" r="7"/><circle cx="214" cy="100" r="7"/><circle cx="276" cy="66" r="7"/><circle cx="338" cy="33" r="8"/></g>
      <path d="m306 34 34-4-8 31" fill="none" stroke="#dfffe6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <g className="e-badge"><circle cx="420" cy="75" r="34" fill="#154a2e" stroke="#8ce9a9" strokeWidth="2"/><path d="m404 76 11 11 21-25" fill="none" stroke="#eaffef" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></g>
    <text x="280" y="316" textAnchor="middle" fill="#b8efc9" fontSize="11" letterSpacing="3">PEQUENOS PASSOS. EVOLUÇÃO REAL.</text>
  </SceneShell>;
}

export default function MetaDayScene({ type, completed = 2, total = 4, percent = 45, goals = [] }) {
  if (type === 'hydration') return <HydrationScene percent={percent}/>;
  if (type === 'habits') return <HabitsScene completed={completed} total={total}/>;
  if (type === 'goals') return <GoalsScene count={total} goals={goals}/>;
  if (type === 'planner') return <PlannerScene/>;
  if (type === 'evolution') return <EvolutionScene/>;
  return null;
}
