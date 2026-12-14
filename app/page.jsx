"use client";

import { useEffect, useRef, useState } from "react";

const TICK_MS = 200;

function useQuery() {
  const [q, setQ] = useState(null);
  useEffect(() => {
    setQ(new URLSearchParams(window.location.search));
  }, []);
  return q;
}

const pad2 = (n) => String(n).padStart(2, "0");
function clock(d) {
  return {
    date: `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`,
    time: `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`,
  };
}

export default function Page() {
  const q = useQuery();
  const [ready, setReady] = useState(false);

  const [running, setRunning] = useState(false);
  const [pause, setPause] = useState(false); // Counter Mode: PAUSE ON freezes the Prod. counters
  const [speed, setSpeed] = useState(39); // m/min
  const [metersSet, setMetersSet] = useState(2330);
  const [labelLength, setLabelLength] = useState(88.9); // mm
  const [labelsXLine, setLabelsXLine] = useState(2);

  const [metersProd, setMetersProd] = useState(0); // current reel/job
  const [metersTotal, setMetersTotal] = useState(18249750); // lifetime odometer
  const [now, setNow] = useState(() => new Date());

  // apply URL overrides once
  useEffect(() => {
    if (!q) return;
    if (q.has("speed")) setSpeed(Number(q.get("speed")));
    if (q.has("metersSet")) setMetersSet(Number(q.get("metersSet")));
    if (q.has("labelLength")) setLabelLength(Number(q.get("labelLength")));
    if (q.has("labelsXLine")) setLabelsXLine(Number(q.get("labelsXLine")));
    if (q.has("total")) setMetersTotal(Number(q.get("total")));
    if (q.get("pause") === "1") setPause(true);
    if (q.get("run") === "1") setRunning(true);
    setReady(true);
  }, [q]);

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
      if (!running) return;
      const dm = (speed / 60) * (TICK_MS / 1000); // metres this tick
      setMetersTotal((n) => n + dm);
      if (!pause) setMetersProd((n) => n + dm);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running, pause, speed]);

  const newJob = () => {
    setMetersSet(Math.round((500 + Math.random() * 4000) / 10) * 10);
    setMetersProd(0);
  };

  // web maths: labels = metres * (1000 / labelLength_mm) * labelsXLine
  const perMetre = labelLength > 0 ? (1000 / labelLength) * labelsXLine : 0;
  const labelsSet = Math.round(metersSet * perMetre);
  const labelsProd = Math.round(metersProd * perMetre);
  const dispSpeed = running ? Math.round(speed) : 0;
  const { date, time } = clock(now);

  const bare = q && q.get("bare") === "1";
  if (!ready) return null;

  return (
    <main style={S.page}>
      <div style={S.panel}>
        {/* header */}
        <div style={S.headerRow}>
          <div style={S.clockBox}>
            <div style={S.clockLine}>{date}</div>
            <div style={S.clockLine}>{time}</div>
          </div>
          <div style={S.title}>PRODUCTION</div>
          <div style={S.logo}>LABELPRESS</div>
        </div>

        {/* two columns */}
        <div style={S.grid}>
          <Field label="Meters Set" value={metersSet} bg={C.yellow} />
          <Field label="Labels Set" value={labelsSet} bg={C.yellow} />

          <Field label="Meters Prod." value={Math.floor(metersProd)} bg={C.blue} fg="#fff" />
          <Field label="Label Length" value={labelLength.toFixed(3)} bg={C.yellow} />

          <Field label="Meters Total" value={Math.floor(metersTotal)} bg={C.red} fg="#fff" />
          <Field label="Labels x Line" value={labelsXLine} bg={C.yellow} />

          <Field
            label="Meters Reset"
            bg={C.label}
            custom={
              <div style={S.resetWrap}>
                <button
                  style={{ ...S.resetBtn, background: "#2f4fc0", color: "#fff" }}
                  onClick={() => !bare && setMetersProd(0)}
                  title="Reset Meters/Labels Prod."
                >
                  &#10003;
                </button>
                <button style={{ ...S.resetBtn, background: "#d63030", color: "#fff" }} title="Cancel">
                  &#8709;
                </button>
              </div>
            }
          />
          <Field label="Labels Prod." value={labelsProd} bg={C.white} />

          <Field
            label="Counter Mode"
            bg={C.label}
            custom={
              <button
                style={{ ...S.modeBtn, background: pause ? "#d9a441" : "#6fae3b" }}
                onClick={() => !bare && setPause((p) => !p)}
              >
                {pause ? "PAUSE ON" : "PAUSE OFF"}
              </button>
            }
          />
          <Field label="Speed  m/min" value={dispSpeed} bg={C.white} />
        </div>

        <div style={S.iconRow}>
          <span style={S.icon}>&#128438;</span>
          <span style={{ flex: 1 }} />
          <span style={S.icon}>&#9783;</span>
          <span style={S.icon}>321</span>
          <span style={S.icon}>123</span>
        </div>
      </div>

      {!bare && (
        <div style={S.controls}>
          <button onClick={() => setRunning((r) => !r)} style={S.ctlBtn}>{running ? "Stop" : "Start"}</button>
          <button onClick={() => setPause((p) => !p)} style={S.ctlBtn}>{pause ? "Pause off" : "Pause on"}</button>
          <button onClick={() => setMetersProd(0)} style={S.ctlBtn}>Reset prod</button>
          <button onClick={newJob} style={S.ctlBtn}>New job</button>
          <label style={S.lbl}>speed m/min
            <input type="number" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} style={S.inp} />
          </label>
          <label style={S.lbl}>meters set
            <input type="number" value={metersSet} onChange={(e) => setMetersSet(Number(e.target.value))} style={S.inp} />
          </label>
          <label style={S.lbl}>label length mm
            <input type="number" step="0.1" value={labelLength} onChange={(e) => setLabelLength(Number(e.target.value))} style={S.inp} />
          </label>
          <label style={S.lbl}>labels x line
            <input type="number" value={labelsXLine} onChange={(e) => setLabelsXLine(Number(e.target.value))} style={S.inp} />
          </label>
          <span style={{ opacity: 0.6 }}>URL: ?run=1&amp;pause=1&amp;speed=39&amp;metersSet=2330&amp;labelLength=88.9&amp;labelsXLine=2&amp;total=18249750&amp;bare=1</span>
        </div>
      )}
    </main>
  );
}

function Field({ label, value, bg, fg, custom }) {
  return (
    <div style={S.fieldRow}>
      <div style={S.labelCell}>{label}</div>
      <div style={{ ...S.valueCell, background: bg, color: fg || "#161623" }}>
        {custom != null ? custom : value}
      </div>
    </div>
  );
}

const C = {
  cyan: "#63c6ce",
  label: "#c7c5d6",
  header: "#dad8e3",
  yellow: "#f4c81e",
  blue: "#2540c8",
  red: "#e12a2a",
  white: "#efefef",
};

const mono = "Arial, Helvetica, sans-serif";

const S = {
  page: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: 24, background: "#9a9a9a", fontFamily: mono },
  panel: { background: C.cyan, border: "12px solid #1f1f1f", borderRadius: 6, padding: 14, width: 760, boxShadow: "inset 0 0 30px rgba(0,0,0,0.35)" },
  headerRow: { display: "flex", alignItems: "stretch", gap: 10, marginBottom: 12 },
  clockBox: { display: "flex", flexDirection: "column", gap: 6, minWidth: 150 },
  clockLine: { background: C.cyan, border: "1px solid #3f9aa0", padding: "6px 10px", fontSize: 15, fontWeight: 700, color: "#123", textAlign: "center" },
  title: { flex: 1, background: C.header, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, letterSpacing: 1, color: "#222" },
  logo: { minWidth: 130, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontStyle: "italic", fontSize: 26, color: "#2b2f8f", border: "1px solid #ccc" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 14, rowGap: 10 },
  fieldRow: { display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "stretch", gap: 2 },
  labelCell: { background: C.label, padding: "10px 12px", fontSize: 16, color: "#222", display: "flex", alignItems: "center" },
  valueCell: { padding: "10px 12px", fontSize: 20, fontWeight: 700, textAlign: "right", display: "flex", alignItems: "center", justifyContent: "flex-end", minHeight: 22 },
  resetWrap: { display: "flex", gap: 8, width: "100%", justifyContent: "flex-start" },
  resetBtn: { width: 40, height: 30, border: "1px solid rgba(0,0,0,0.3)", borderRadius: 3, fontSize: 16, cursor: "pointer" },
  modeBtn: { width: "100%", height: 34, border: "1px solid rgba(0,0,0,0.3)", borderRadius: 2, fontWeight: 700, color: "#123", cursor: "pointer", fontFamily: mono },
  iconRow: { display: "flex", alignItems: "center", gap: 10, marginTop: 14 },
  icon: { background: C.header, border: "1px solid #b7b5c4", padding: "8px 12px", fontSize: 16, color: "#333", minWidth: 34, textAlign: "center" },
  controls: { display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", alignItems: "flex-end", color: "#111", fontSize: 14, maxWidth: 760 },
  ctlBtn: { background: "#1f2937", color: "#e5e7eb", border: "1px solid #374151", borderRadius: 6, padding: "8px 14px", cursor: "pointer" },
  lbl: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12 },
  inp: { width: 100, background: "#111827", color: "#e5e7eb", border: "1px solid #374151", borderRadius: 6, padding: "6px 8px" },
};
