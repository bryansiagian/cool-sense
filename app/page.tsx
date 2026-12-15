"use client";
import Insight from "./Insight";
import { sample, history } from "./engine";
import { useState, useEffect } from "react";
import {
  Snowflake,
  SlidersHorizontal,
  ChartNoAxesCombined,
  History,
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Thermometer,
  Droplets,
  Users,
  CalendarDays,
  Power,
  Download,
  Clock3,
  Building2,
  FlaskConical,
  ChevronRight,
} from "lucide-react";
import {
  rooms,
  defaults,
  restoreState,
  clock,
  decide,
  tick,
  costs,
  estimate,
  type State,
} from "./engine";
import Room from "./Room";

const tabs = ["Simulator", "Energi & ROI", "Riwayat"];
const icons = [SlidersHorizontal, ChartNoAxesCombined, History];
const fmt = (v: number) =>
  v.toLocaleString("id-ID", { maximumFractionDigits: 1 });
const money = (v: number) => "Rp" + Math.round(v).toLocaleString("id-ID");
const presets = [
  defaults,
  {
    ...defaults,
    minute: 495,
    people: 24,
    pir: true,
    temp: 26,
    empty: 0,
  },
  { ...defaults, minute: 580, temp: 24, empty: 0 },
  { ...defaults, scheduled: false },
];
const names = [
  "Sebelum kelas",
  "Kelas aktif",
  "Kelas selesai",
  "Kelas dibatalkan",
];
const scenarioHints = [
  "AC mulai mendinginkan sebelum kelas.",
  "Lihat respons AC saat ruangan terisi.",
  "Majukan waktu hingga AC mati.",
  "Lihat kondisi ruang tanpa jadwal.",
];

function entry(s: State, event: string) {
  const d = decide(s);
  return {
    time: clock(s.minute),
    event,
    ac: d.on ? "ON" : "OFF",
    reason: d.reason,
    temp: s.temp,
    people: s.people,
  };
}
function init(i: number) {
  const s = presets[i];
  return { s, samples: [sample(s)], log: [entry(s, "Simulasi awal")] };
}
function Switch({
  label,
  on,
  change,
}: {
  label: string;
  on: boolean;
  change: () => void;
}) {
  return (
    <button className="switch" role="switch" aria-checked={on} onClick={change}>
      {label}
      <i />
    </button>
  );
}
function Range({
  label,
  value,
  max,
  min = 0,
  unit = "",
  change,
}: {
  label: string;
  value: number;
  max: number;
  min?: number;
  unit?: string;
  change: (v: number) => void;
}) {
  return (
    <label className="range">
      <span>
        {label}
        <b>
          {value}
          {unit}
        </b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => change(+e.target.value)}
        style={{
          background:
            "linear-gradient(to right,#078978 " +
            ((value - min) / (max - min)) * 100 +
            "%,#e5edec 0)",
        }}
      />
    </label>
  );
}
function Log({
  log,
  room,
  full = false,
}: {
  log: ReturnType<typeof entry>[];
  room: string;
  full?: boolean;
}) {
  function download() {
    const url = URL.createObjectURL(
      new Blob(
        [
          "\uFEFFWaktu;Peristiwa;AC;Alasan;Suhu;Penghuni\n" +
            log.map((r) => Object.values(r).join(";")).join("\n"),
        ],
        { type: "text/csv" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "Simulasi-" + room + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section>
      <div className="row">
        <h2>
          <History />
          Aktivitas {room}
        </h2>
        <button onClick={download}>
          <Download />
          CSV
        </button>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {["Waktu", "Peristiwa", "AC", "Alasan", "Suhu", "Orang"].map(
                (t) => (
                  <th key={t}>{t}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {log.slice(0, full ? 200 : 5).map((r, i) => (
              <tr key={i}>
                {Object.values(r).map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
const fields: Record<keyof typeof costs, string> = {
  units: "Jumlah AC",
  watts: "Daya rata-rata per AC (W)",
  days: "Hari aktif per bulan",
  rate: "Tarif (Rp/kWh)",
  base: "Jam per hari • konvensional",
  smart: "Jam per hari • CoolSense",
  price: "Harga perangkat (Rp)",
  install: "Instalasi per AC (Rp)",
  fee: "Langganan per AC/bulan (Rp)",
  service: "Perawatan per AC/tahun (Rp)",
};
function Energy({
  c,
  set,
}: {
  c: typeof costs;
  set: (v: typeof costs) => void;
}) {
  const x = estimate(c);
  return (
    <div className="cols">
      <div className="stack">
        <section className="dark">
          <small>ESTIMASI PENGHEMATAN BERSIH / BULAN</small>
          <h1>{money(x.net)}</h1>
          <p>Setelah biaya langganan dan pemeliharaan untuk {c.units} AC.</p>
          <div className="duo">
            <div>
              Balik modal
              <h2>
                {x.payback === null
                  ? "Tidak tercapai"
                  : fmt(x.payback) + " bulan"}
              </h2>
            </div>
            <div>
              ROI tahun pertama
              <h2>{x.roi === null ? "—" : fmt(x.roi) + "%"}</h2>
            </div>
          </div>
        </section>
        <section>
          <h2>
            <ChartNoAxesCombined />
            Konsumsi bulanan
          </h2>
          {[x.before, x.after].map((v, i) => (
            <div key={i} className="bar">
              <div className="row">
                {i ? "CoolSense" : "Konvensional"}
                <b>{fmt(v)} kWh</b>
              </div>
              <div>
                <i
                  style={{
                    width: (v / Math.max(x.before, x.after, 1)) * 100 + "%",
                    background: i ? "#078978" : "#94a6b2",
                  }}
                />
              </div>
              {money(v * c.rate)}
            </div>
          ))}
          <hr />
          {[
            ["Investasi awal", x.capital],
            ["Selisih tagihan listrik / bulan", x.gross],
            ["Biaya layanan / bulan", x.gross - x.net],
            ["Penghematan bersih / tahun", 12 * x.net],
          ].map(([l, v]) => (
            <p className="row" key={l}>
              {l}
              <b>{money(+v)}</b>
            </p>
          ))}
        </section>
        <section>
          <h2>Dasar perhitungan</h2>
          <p>
            Energi = daya rata-rata (kW) × jam aktif × hari × jumlah AC. Balik
            modal = investasi awal ÷ penghematan bersih bulanan. ROI tahun
            pertama memperhitungkan seluruh investasi awal.
          </p>
          <p>
            Kalkulator memakai asumsi jam harian terpisah dari jam simulator.
            Ubah durasi untuk menguji skenario tanpa penghematan atau
            pemborosan. Angka ini belum diukur di lapangan.
          </p>
        </section>
      </div>
      <section>
        <div className="row">
          <h2>Asumsi biaya</h2>
          <button onClick={() => set(costs)}>Reset</button>
        </div>
        {(Object.keys(fields) as (keyof typeof costs)[]).map((k) => {
          const max =
              k === "days" ? 31 : k === "base" || k === "smart" ? 24 : 1e9,
            min = k === "units" ? 1 : 0;
          return (
            <label className="field" key={k}>
              {fields[k]}
              <input
                type="number"
                min={min}
                max={max}
                step={max === 24 ? 0.1 : 1}
                value={c[k] || ""}
                placeholder="0"
                onChange={(e) =>
                  set({
                    ...c,
                    [k]: Math.min(
                      max,
                      Math.max(
                        min,
                        max === 24
                          ? +e.target.value
                          : Math.floor(+e.target.value),
                      ),
                    ),
                  })
                }
              />
            </label>
          );
        })}
      </section>
    </div>
  );
}
export default function Page() {
  const [all, setAll] = useState(() => rooms.map((_, i) => init(i)));
  const [tab, setTab] = useState(0),
    [id, setId] = useState(0),
    [speed, setSpeed] = useState(10),
    [run, setRun] = useState(false),
    [c, setC] = useState(costs),
    [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("cool-v1");
      if (saved) {
        const v = JSON.parse(saved);
        if (Array.isArray(v.all) && v.all.length >= rooms.length && v.c) {
          setAll(v.all.slice(0, rooms.length).map((room: ReturnType<typeof init>) => ({
            ...room,
            s: restoreState(room.s),
            samples: room.samples?.map(({ minute, people }) => ({ minute, people })) ?? [sample(room.s)],
          })));
          setC(v.c.price === 1_000_000 && !v.pricingVersion ? { ...v.c, price: costs.price } : v.c);
        }
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("cool-v1", JSON.stringify({ all, c, pricingVersion: 2 }));
      } catch {}
  }, [all, c, ready]);
  const { s, log } = all[id],
    d = decide(s);
  function update(fn: (v: State) => State, event: string, n = 1) {
    setAll((prev) =>
      prev.map((r, i) => {
        if (i !== id) return r;
        let { s, log } = r;
        let samples = r.samples ?? [sample(s)];
        for (let j = 0; j < n; j++) {
          const next = fn(s),
            a = decide(s),
            b = decide(next);
          if (
            event ||
            a.reason !== b.reason ||
            a.cooling !== b.cooling ||
            s.people !== next.people ||
            next.minute % 15 === 0
          )
            log = [
              entry(
                next,
                event ||
                  (s.people !== next.people
                    ? "Pergantian kelas"
                    : a.cooling !== b.cooling
                      ? "Perubahan pendinginan"
                      : "Pembaruan waktu"),
              ),
              ...log,
            ].slice(0, 200);
          samples = history(
            samples,
            next,
            names.includes(event) ||
              (event === "Waktu diubah" && s.minute !== next.minute),
          );
          s = next;
        }
        return { s, log, samples };
      }),
    );
  }
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => update(tick, ""), 60000 / speed);
    return () => clearInterval(t);
  }, [run, speed, id]);
  const patch = (part: Partial<State>, event = "Parameter diubah") =>
    update((v) => ({ ...v, ...part }), event);
  const time = (name: string, value: number, change: (v: number) => void, min = 0, max = 1439) => (
    <label>
      {name}
      <input type="time" value={clock(value)} min={clock(min)} max={clock(max)}
        onChange={(e) => {
          if (!e.target.value) return;
          const [h, m] = e.target.value.split(":").map(Number);
          const minute = h * 60 + m;
          if (minute >= min && minute <= max) change(minute);
        }}
      />
    </label>
  );
  function editSession(index: number, key: "start" | "end", minute: number) {
    update(v => ({
      ...v,
      sessions: v.sessions.map((slot, i) => i === index ? { ...slot, [key]: minute } : slot),
    }), "Jadwal sesi " + (index + 1) + " diubah");
  }
  return (
    <>
      <header>
        <div className="wrap head">
          <div className="logo">
            <i>
              <Snowflake />
            </i>
            Cool<span>Sense</span>
          </div>
          <nav>
            {tabs.map((t, i) => {
              const I = icons[i];
              return (
                <button
                  key={t}
                  className={tab === i ? "selected" : ""}
                  aria-current={tab === i ? "page" : undefined}
                  onClick={() => {
                    setRun(false);
                    setTab(i);
                  }}
                >
                  <I />
                  {t}
                </button>
              );
            })}
          </nav>
          <span className="tag">
            <FlaskConical />
            Mode simulasi
          </span>
        </div>
      </header>
      <main className="wrap">
        <div className="row title">
          <div>
            <h1>
              {
                ["Simulator ruang kelas", "Energi & ROI", "Riwayat simulasi"][
                  tab
                ]
              }
            </h1>
            <p>
              {
                [
                  "Uji respons AC terhadap perubahan kondisi ruang.",
                  "Bandingkan biaya operasional dari sisi pembeli.",
                  "200 aktivitas terakhir per ruang, tersimpan di browser ini.",
                ][tab]
              }
            </p>
          </div>
          {tab !== 1 && (
            <label className="picker">
              <Building2 />
              <select
                aria-label="Ruang kelas"
                value={id}
                onChange={(e) => {
                  setRun(false);
                  setId(+e.target.value);
                }}
              >
                {rooms.map((r, i) => (
                  <option value={i} key={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {tab === 1 ? (
          <Energy c={c} set={setC} />
        ) : tab === 2 ? (
          <Log room={rooms[id]} log={log} full />
        ) : (
          <>
            <section className="scenario-panel" aria-labelledby="scenario-title">
              <h2 id="scenario-title">Pilih situasi ruang kelas</h2>
              <p>Setelah memilih, tekan <b>Majukan 10 menit</b> untuk melihat respons AC.</p>
              <div className="scenario-grid">
                {names.map((name, i) => (
                  <button
                    key={name}
                    className="scenario-choice"
                    onClick={() => {
                      setRun(false);
                      update(() => presets[i], name);
                    }}
                  >
                    <b>{name}</b>
                    <span>{scenarioHints[i]}</span>
                  </button>
                ))}
              </div>
            </section>
            <div className="cols simulator-cols">
              <div className="stack">
                <section className="hero">
                  <div className="dark scene">
                    <Room active={d.cooling} people={s.people} />
                    <div className="info">
                      <span className="status" data-ac={d.cooling ? "cooling" : d.on ? "standby" : "off"} role="status">
                        <i />
                        {d.on
                          ? d.cooling
                            ? "AC mendinginkan"
                            : "AC aktif • siaga"
                          : "AC mati"}
                      </span>
                      <div className="degree">
                        {fmt(s.temp)}
                        <sup>°C</sup>
                      </div>
                      <small>
                        Suhu ruang &nbsp; / &nbsp; Target {s.target}°C
                      </small>
                      <h2>{d.reason}</h2>
                      <p>{d.detail}</p>
                    </div>
                  </div>
                  <div className="toolbar">
                    <strong>
                      <Clock3 />
                      <span>
                        <small>Jam simulasi</small>
                        {clock(s.minute)}
                      </span>
                    </strong>
                    <button className="primary" onClick={() => update(tick, "", 10)}>
                      <FastForward />
                      Majukan 10 menit
                    </button>
                    <button onClick={() => setRun(!run)}>
                      {run ? <Pause /> : <Play />}
                      {run ? "Jeda" : "Jalankan"}
                    </button>
                    <label className="speed-control">
                      Kecepatan
                      <select
                        aria-label="Kecepatan"
                        value={speed}
                        onChange={(e) => setSpeed(+e.target.value)}
                      >
                        {[1, 10, 60, 300].map((n) => (
                          <option value={n} key={n}>
                            {n}×
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      aria-label="Reset ruang dan hapus riwayat"
                      title="Reset ruang dan hapus riwayat"
                      onClick={() => {
                        if (confirm("Reset ruang ini dan hapus riwayatnya?")) {
                          setRun(false);
                          setAll(all.map((v, i) => (i === id ? init(i) : v)));
                        }
                      }}
                    >
                      <RotateCcw /> Reset
                    </button>
                  </div>
                </section>
                <div className="metrics">
                  {[Users, Droplets].map((I, i) => (
                    <section key={i}>
                      <I />
                      <span>
                        {["Penghuni kini", "Kelembapan"][i]}
                      </span>
                      <strong>
                        {[s.people, s.rh][i]}{" "}
                        <small>{["orang", "%"][i]}</small>
                      </strong>
                    </section>
                  ))}
                </div>
                <Insight s={s} samples={all[id].samples ?? [sample(s)]} />
                <section>
                  <div className="row">
                    <h2>
                      <CalendarDays />
                      Jadwal kelas
                    </h2>
                    <span className="tag">
                      {s.scheduled ? "Terjadwal" : "Dibatalkan"}
                    </span>
                  </div>
                  <div className="times">
                    {time("Jam simulasi", s.minute, minute => patch({ minute }, "Waktu diubah"))}
                  </div>
                  {s.sessions.map((slot, i) => (
                    <fieldset className="session" key={i}>
                      <legend>Sesi {i + 1} · {!s.scheduled ? "Nonaktif" : s.minute < slot.start ? "Akan datang" : s.minute < slot.end ? "Berlangsung" : "Selesai"}</legend>
                      <div className="times">
                        {time("Mulai", slot.start, v => editSession(i, "start", v),
                          s.sessions[i - 1]?.end ?? 0, slot.end - 1)}
                        {time("Selesai", slot.end, v => editSession(i, "end", v),
                          slot.start + 1, s.sessions[i + 1]?.start ?? 1439)}
                      </div>
                    </fieldset>
                  ))}
                  <Switch
                    label="Aktifkan jadwal harian"
                    on={s.scheduled}
                    change={() =>
                      patch({ scheduled: !s.scheduled }, "Jadwal diubah")
                    }
                  />
                  <Range
                    label="Pendinginan sebelum kelas"
                    unit=" menit"
                    value={s.lead}
                    max={30}
                    change={(lead) => patch({ lead })}
                  />
                  <p>
                    Jadwal menyimulasikan kedatangan 24 orang saat jam mulai dan
                    ruangan kosong saat selesai. Mengubah jam langsung hanya
                    memindahkan waktu.
                  </p>
                </section>
                <Log room={rooms[id]} log={log} />
              </div>
              <div className="stack">
                <section>
                  <h2>
                    <SlidersHorizontal />
                    Kontrol simulasi
                  </h2>
                  <p>Pilih siapa yang mengatur AC virtual.</p>
                  <div className="seg">
                    {["Otomatis", "Manual"].map((n, i) => (
                      <button
                        key={n}
                        className={s.auto === (i === 0) ? "active" : ""}
                        aria-pressed={s.auto === (i === 0)}
                        onClick={() => patch({ auto: i === 0, manual: d.on }, n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  {!s.auto && (
                    <Switch
                      label="Daya AC"
                      on={s.manual}
                      change={() => patch({ manual: !s.manual }, "Daya manual")}
                    />
                  )}
                  <Range
                    label="Target suhu AC"
                    min={16}
                    max={30}
                    value={s.target}
                    unit="°C"
                    change={(target) => patch({ target })}
                  />
                </section>
                <details className="advanced-controls">
                  <summary>Pengaturan lanjutan</summary>
                  <p>Ubah sensor virtual dan jeda mati saat ruangan kosong.</p>
                  <hr />
                  <h2>
                    <Thermometer />
                    Sensor virtual
                  </h2>
                  <Range
                    label="Suhu ruangan"
                    min={15}
                    max={40}
                    value={s.temp}
                    unit="°C"
                    change={(temp) => patch({ temp })}
                  />
                  <Range
                    label="Jumlah penghuni"
                    max={60}
                    value={s.people}
                    unit=" orang"
                    change={(people) =>
                      patch({ people, pir: people > 0, empty: 0 })
                    }
                  />
                  <Switch
                    label="Gerakan terdeteksi (PIR)"
                    on={s.pir}
                    change={() => patch({ pir: !s.pir, empty: 0 })}
                  />
                  <Range
                    label="Kelembapan"
                    max={100}
                    value={s.rh}
                    unit="%"
                    change={(rh) => patch({ rh })}
                  />
                  <hr />
                  <h2>
                    <Power />
                    Otomatisasi
                  </h2>
                  <Range
                    label="Jeda mati saat kosong"
                    min={0}
                    max={30}
                    unit=" menit"
                    value={s.delay}
                    change={(delay) => patch({ delay })}
                  />
                  <p>
                    Tanpa aktivitas selama {s.empty} menit. AC otomatis aktif saat
                    ada penghuni, sinyal PIR, masa tunggu, atau jadwal pendinginan
                    awal.
                  </p>
                </details>
                <section className="note">
                  <h2>Data simulasi</h2>
                  <p>
                    Jadwal dan aturan sederhana menggantikan prediksi GRU. Kelembapan hanya ditampilkan. Tidak ada sensor atau AC fisik
                    yang terhubung.
                  </p>
                  <button
                    onClick={() => {
                      setRun(false);
                      setTab(1);
                      window.scrollTo(0, 0);
                    }}
                  >
                    Hitung potensi hemat <ChevronRight />
                  </button>
                </section>
              </div>
            </div>
          </>
        )}
        <footer>
          CoolSense &nbsp; / &nbsp; Simulator AC ruang kelas &nbsp; · &nbsp;
          Kelompok 02
        </footer>
      </main>
    </>
  );
}
