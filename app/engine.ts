export const rooms = ["GD 525", "GD 526", "GD 527", "GD 528"];
export const defaults = {
  minute: 470,
  temp: 29,
  rh: 62,
  co2: 480,
  people: 0,
  pir: false,
  delay: 15,
  empty: 20,
  start: 480,
  end: 580,
  lead: 10,
  scheduled: true,
  auto: true,
  manual: false,
  target: 24,
};
export type State = typeof defaults;
export const clock = (m: number) =>
  [Math.floor(m / 60), m % 60].map((n) => String(n).padStart(2, "0")).join(":");
export function decide(s: State) {
  const gap = s.start - s.minute;
  const pre = s.scheduled && gap > 0 && gap <= s.lead;
  const occupied = s.people > 0 || s.pir;
  const hold = !occupied && s.empty < s.delay;
  const reason = !s.auto
    ? "Kontrol manual"
    : occupied
      ? "Aktivitas terdeteksi"
      : hold
        ? "Menunggu konfirmasi kosong"
        : pre
          ? "Pendinginan awal"
          : "Ruangan kosong";
  const on = s.auto ? occupied || hold || pre : s.manual;
  const cooling = on && s.temp > s.target;
  const detail = !s.auto
    ? "Status AC mengikuti pilihan Anda."
    : occupied
      ? "Jumlah penghuni atau sinyal PIR menunjukkan aktivitas."
      : hold
        ? "AC tetap aktif selama masa tunggu."
        : pre
          ? "Kelas dimulai dalam " + gap + " menit."
          : "Tidak ada aktivitas atau jadwal dalam jendela pendinginan awal.";
  return { on, cooling, reason, detail };
}
export function tick(s: State): State {
  const { cooling } = decide(s);
  const minute = (s.minute + 1) % 1440;
  const arrived = s.scheduled && minute === s.start;
  const left = s.scheduled && minute === s.end;
  const people = arrived ? 24 : left ? 0 : s.people;
  const pir = arrived || (!left && s.pir);
  return {
    ...s,
    minute,
    people,
    pir,
    empty: people || pir || left ? 0 : s.empty + 1,
    temp: +(
      cooling
        ? Math.max(s.target, s.temp - 0.3)
        : s.temp < 30
          ? s.temp + 0.1
          : s.temp
    ).toFixed(1),
    co2: Math.max(
      420,
      Math.min(2500, s.co2 + (people ? Math.ceil(people / 4) : -4)),
    ),
  };
}
export const costs = {
  units: 1,
  watts: 900,
  days: 22,
  rate: 1500,
  base: 10,
  smart: 7,
  price: 1000000,
  install: 150000,
  fee: 25000,
  service: 100000,
};
export function estimate(c: typeof costs) {
  const k = (c.watts / 1000) * c.units * c.days;
  const before = k * c.base,
    after = k * c.smart;
  const gross = (before - after) * c.rate;
  const net = gross - c.units * (c.fee + c.service / 12);
  const capital = c.units * (c.price + c.install);
  return {
    before,
    after,
    gross,
    net,
    capital,
    payback: net > 0 ? capital / net : null,
    roi: capital ? ((12 * net - capital) / capital) * 100 : null,
  };
}

export type Sample = Pick<State, "minute" | "people" | "co2">;
export function sample({ minute, people, co2 }: State): Sample {
  return { minute, people, co2 };
}
export function history(rows: Sample[], next: State, reset = false) {
  const last = rows.at(-1);
  const prior =
    reset || !last
      ? []
      : next.minute === last.minute
        ? rows.slice(0, -1)
        : next.minute === last.minute + 1
          ? rows
          : [];
  return [...prior, sample(next)].slice(-31);
}
export function forecast(s: State, offset: number) {
  const m = (s.minute + offset) % 1440;
  if (offset < 1) return s.people;
  if (!s.scheduled) return s.people;
  if (m >= s.start && m < s.end)
    return s.minute >= s.start && s.minute < s.end && m >= s.minute
      ? s.people
      : 24;
  if (m >= s.end && s.minute < s.end && m >= s.minute) return 0;
  return s.people;
}
