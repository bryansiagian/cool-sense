import { ChartNoAxesCombined, Snowflake } from "lucide-react";
import { clock, decide, forecast, type State, type Sample } from "./engine";

export default function Insight({
  s,
  samples,
}: {
  s: State;
  samples: Sample[];
}) {
  const d = decide(s),
    gap = s.start - s.minute;
  const times = (offset: number) => clock((1440 + s.minute + offset) % 1440);
  const future = Array.from({ length: 31 }, (_, i) => forecast(s, i));
  const x = (t: number) => 40 + (30 + t) * 9;
  const max = Math.max(30, ...samples.map((r) => r.people), ...future);
  const y = (v: number) => 118 - (100 * v) / max;
  const past = samples
    .map((r) => x(r.minute - s.minute) + "," + y(r.people))
    .join(" ");
  const path = future
    .map((v, i) => (i ? "H" + x(i) + "V" + y(v) : "M" + x(0) + " " + y(v)))
    .join(" ");
  const schedule = !s.scheduled
    ? "Jadwal dibatalkan."
    : gap > 0
      ? "Kelas mulai pukul " + clock(s.start) + ", dalam " + gap + " menit."
      : s.minute < s.end
        ? "Kelas sedang berlangsung hingga " + clock(s.end) + "."
        : "Jadwal hari ini selesai.";
  const start = Math.max(0, s.start - s.lead);
  const rationale = !s.auto
    ? "Mode manual mengabaikan jadwal."
    : !s.scheduled || gap <= 0
      ? "Tidak ada pendinginan awal yang menunggu untuk hari ini."
      : s.lead === 0
        ? "Jeda awal 0 menit. AC menunggu aktivitas."
        : "Perkiraan saat kelas mulai " +
          forecast(s, gap) +
          " orang. Jendela pendinginan dimulai pukul " +
          clock(start) +
          " sesuai pengaturan " +
          s.lead +
          " menit sebelum kelas" +
          (s.start < s.lead ? " (dibatasi pukul 00.00)" : "") +
          ".";
  return (
    <>
      <section className="forecast">
        <h2>
          <ChartNoAxesCombined />
          Okupansi ruang kelas
        </h2>
        <div className="compare">
          <div>
            Aktual simulasi · {times(0)}
            <strong>{s.people} orang</strong>
          </div>
          <div>
            Prediksi jadwal · {times(15)}
            <strong>{future[15]} orang</strong>
          </div>
        </div>
        <div className="keys">
          <span>Aktual simulasi</span>
          <span>Prediksi okupansi</span>
        </div>
        <svg
          viewBox="0 0 620 158"
          role="img"
          aria-label={
            "Okupansi dalam orang. Sekarang " +
            s.people +
            ", proyeksi 15 menit " +
            future[15] +
            ", 30 menit " +
            future[30]
          }
        >
          <rect x="310" y="18" width="270" height="100" fill="#f6f5ff" />
          {[0, Math.floor(max / 2), max].map((v) => (
            <g key={v}>
              <path d={"M40 " + y(v) + "H580"} stroke="#dce6e8" />
              <text x="29" y={y(v) + 5} textAnchor="end">
                {v}
              </text>
            </g>
          ))}
          <path d="M310 15V120" stroke="#70858d" strokeDasharray="3 3" />
          <polyline
            points={past}
            fill="none"
            stroke="#007767"
            strokeWidth="4"
          />
          <path
            d={path}
            stroke="#6951bf"
            strokeWidth="4"
            fill="none"
            strokeDasharray="7 4"
          />
          {[0, 15, 30].map((i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(future[i])}
              r="5"
              fill={i ? "#6951bf" : "#007767"}
            />
          ))}
          {[-30, -15, 0, 15, 30].map((i) => (
            <text key={i} x={x(i)} y="146" textAnchor="middle">
              {i ? times(i) : "Kini"}
            </text>
          ))}
        </svg>
        <p>
          {samples.length === 1
            ? "Jalankan simulasi untuk merekam riwayat."
            : "Riwayat " + (samples.length - 1) + " menit terakhir."}{" "}
          Garis putus-putus menunjukkan perkiraan 30 menit ke depan. Jadwal
          mengasumsikan 24 orang datang saat kelas mulai dan pulang saat
          selesai. Di luar perubahan jadwal, jumlah terakhir dipertahankan.
        </p>
        <details>
          <summary>Data sensor dan cara membaca prediksi</summary>
          <p>
            CO₂ {s.co2} ppm adalah pembacaan sensor virtual saat ini. Grafik
            menunjukkan jumlah orang. Rancangan GRU akan mengolah riwayat sensor
            dan jadwal untuk memperkirakan okupansi. Demo ini belum menjalankan
            GRU.
          </p>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Jam</th>
                  <th>Orang</th>
                  <th>CO₂ (ppm)</th>
                  <th>Sumber</th>
                </tr>
              </thead>
              <tbody>
                {samples.map((r) => (
                  <tr key={r.minute}>
                    <td>{clock(r.minute)}</td>
                    <td>{r.people}</td>
                    <td>{r.co2}</td>
                    <td>Simulasi</td>
                  </tr>
                ))}
                {[5, 10, 15, 20, 25, 30].map((i) => (
                  <tr key={i + "f"}>
                    <td>{times(i)}</td>
                    <td>{future[i]}</td>
                    <td>—</td>
                    <td>Prediksi</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
      <section className="why">
        <h2>
          <Snowflake />
          Alasan kontrol AC
        </h2>
        <h3>
          {d.reason} · {d.on ? (d.cooling ? "Mendinginkan" : "Siaga") : "Mati"}
        </h3>
        <p>
          {schedule} {rationale}
        </p>
        <p>
          {d.detail} Suhu {s.temp}°C{" "}
          {s.temp > s.target
            ? "di atas"
            : s.temp === s.target
              ? "sama dengan"
              : "di bawah"}{" "}
          target {s.target}°C.{" "}
          {d.on
            ? d.cooling
              ? "AC sedang menurunkan suhu."
              : "Target tercapai, AC siaga."
            : "Pendinginan tidak berjalan."}{" "}
          Kelembapan {s.rh}% hanya dipantau dan tidak mengubah waktu mulai.
        </p>
      </section>
    </>
  );
}
