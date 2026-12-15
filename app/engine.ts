export const rooms = ["GD 914", "GD 511"];
export const defaults = {
  minute: 470,
  temp: 29,
  rh: 62,
  people: 0,
  pir: false,
  delay: 15,
  empty: 20,
  sessions: [
    { start: 480, end: 580 },
    { start: 630, end: 730 },
    { start: 810, end: 910 },
  ],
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
  const next = s.sessions.find(session => session.start > s.minute);
  const gap = next ? next.start - s.minute : Infinity;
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
  const arrived = s.scheduled && s.sessions.some(session => minute === session.start);
  const left = s.scheduled && s.sessions.some(session => minute === session.end);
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
  };
}
export const costs = {
  units: 1,
  watts: 900,
  days: 22,
  rate: 1500,
  base: 10,
  smart: 7,
  price: 487000,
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

export type Sample = Pick<State, "minute" | "people">;
export function sample({ minute, people }: State): Sample {
  return { minute, people };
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
  if (!s.scheduled || offset < 1) return s.people;
  const until = s.minute + offset;
  let people = s.people;
  for (let day = 0; day <= Math.floor(until / 1440); day++) {
    for (const session of s.sessions) {
      const start = day * 1440 + session.start;
      const end = day * 1440 + session.end;
      if (s.minute < start && start <= until) people = 24;
      if (s.minute < end && end <= until) people = 0;
    }
  }
  return people;
}

export function restoreState(saved: Partial<State> & { start?: number; end?: number }): State {
  let sessions = saved.sessions;
  if (!sessions && saved.start !== undefined && saved.end !== undefined) {
    const first = { start: saved.start, end: saved.end };
    const otherSessions = defaults.sessions.slice(1);
    if (otherSessions.every(slot => slot.end <= first.start || slot.start >= first.end)) {
      sessions = [first, ...otherSessions].sort((a, b) => a.start - b.start);
    }
  }
  return { ...defaults, ...saved, sessions: sessions ?? defaults.sessions };
}
