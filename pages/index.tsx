import { useEffect, useState } from "react";

type User = { steamId: string };
type Workout = {
  id: string;
  training_date: string;
  category: string;
  duration_minutes: number | null;
  notes: string | null;
};

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("Last hits");
  const [duration, setDuration] = useState("30");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    const me = await fetch("/api/me");
    const meData = await me.json();
    setUser(meData.user ?? null);
    if (meData.user) {
      const response = await fetch("/api/workouts");
      const data = await response.json();
      setWorkouts(data.workouts ?? []);
    } else {
      setWorkouts([]);
    }
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  async function addWorkout(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const response = await fetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        durationMinutes: Number(duration),
        notes
      })
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not save workout.");
      return;
    }
    setNotes("");
    await refresh();
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/">DOTA <span>TRAINING HUB</span></a>
        <span className="secure">● PERSONAL STATS</span>
      </header>

      <section className="hero">
        <div className="eyebrow">YOUR TRAINING. YOUR PROGRESS.</div>
        <h1>Play smarter.<br /><em>Climb higher.</em></h1>
        <p className="sub">Твой личный тренировочный штаб для Dota 2.</p>
        {!loading && !user && (
          <a className="steamButton" href="/api/auth/steam">
            <span className="steamIcon">S</span> Войти через Steam
          </a>
        )}
        {user && (
          <div className="profileLine">
            <span className="onlineDot" /> Steam ID: <b>{user.steamId}</b>
            <a href="/api/auth/logout" className="logout">Выйти</a>
          </div>
        )}
        <div className="heroMark">DOTA<br />2</div>
      </section>

      {loading ? <p className="muted">Загружаем профиль...</p> : user ? (
        <section className="content">
          <div className="sectionHead">
            <div><div className="eyebrow">TRAINING LOG</div><h2>Тренировки</h2></div>
            <span className="count">{workouts.length} ЗАПИСЕЙ</span>
          </div>

          <form className="panel form" onSubmit={addWorkout}>
            <label>Тип тренировки
              <select value={category} onChange={e => setCategory(e.target.value)}>
                <option>Last hits</option>
                <option>Кастомка / механика</option>
                <option>Пул героев</option>
                <option>Реплей-ревью</option>
                <option>Ranked</option>
                <option>Другое</option>
              </select>
            </label>
            <label>Длительность (минуты)
              <input type="number" min="1" max="1440" value={duration} onChange={e => setDuration(e.target.value)} required />
            </label>
            <label className="wide">Заметки
              <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Что получилось? Над чем поработать?" maxLength={2000} />
            </label>
            <button className="primary" type="submit">＋ Сохранить тренировку</button>
            {error && <p className="error">{error}</p>}
          </form>

          <div className="sectionHead historyHead"><div><div className="eyebrow">YOUR HISTORY</div><h2>История занятий</h2></div></div>
          {workouts.length === 0 ? <div className="empty panel">Пока пусто. Добавь первую тренировку — начнём собирать статистику.</div> :
            <div className="workoutList">{workouts.map(w => (
              <article className="panel workout" key={w.id}>
                <div className="workoutIcon">⚔</div>
                <div className="workoutMain"><b>{w.category}</b><span>{new Date(w.training_date).toLocaleString()}</span>{w.notes && <p>{w.notes}</p>}</div>
                <strong>{w.duration_minutes ?? "—"} <small>МИН</small></strong>
              </article>
            ))}</div>
          }
        </section>
      ) : (
        <section className="introGrid">
          <article className="panel feature"><span>01</span><h3>Личный прогресс</h3><p>Тренировки и заметки доступны только после входа в свой профиль.</p></article>
          <article className="panel feature"><span>02</span><h3>Steam ID</h3><p>Вход через официальный Steam OpenID. Пароль Steam нашему сайту не передаётся.</p></article>
          <article className="panel feature"><span>03</span><h3>Твой путь к MMR</h3><p>Добавим аналитику, героев, матчи, календарь и цели следующими этапами.</p></article>
        </section>
      )}

      <footer>UNOFFICIAL COMMUNITY PROJECT · NOT AFFILIATED WITH VALVE</footer>
    </main>
  );
}
