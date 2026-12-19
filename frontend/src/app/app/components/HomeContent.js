import { createContext, useContext, useEffect, useState } from "react";
import { ListChecks, Timer, Plus, Trash2, Play, Pause, RotateCcw } from "lucide-react";
import { api } from "../api";

const FocusTimer = createContext(null);
const modes = { Focus: 25, "Short break": 5, "Long break": 15 };

export default function HomeContent() {
  const timer = useContext(FocusTimer);
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const done = tasks.filter(task => task.completed).length;

  useEffect(() => {
    api("/tasks").then(data => setTasks(data.sort((a,b) => b.createdAt.localeCompare(a.createdAt))))
      .catch(() => setError("Could not load tasks."))
      .finally(() => setBusy(false));
  }, []);

  async function change(action, task) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (action === "add") {
        const draft = { text: text.trim() };
        const saved = await api("/tasks", "POST", draft);
        setTasks([saved, ...tasks]);
        setText("");
      } else if (action === "toggle") {
        const completed = !task.completed;
        await api("/tasks/" + task.taskId, "PUT", { completed });
        setTasks(tasks.map(t => t === task ? { ...t, completed } : t));
      } else {
        await api("/tasks/" + task.taskId, "DELETE");
        setTasks(tasks.filter(t => t !== task));
      }
    } catch {
      setError("Could not update tasks. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="desk">
    <section className="panel">
      <div className="between"><h2><ListChecks/>Tasks</h2><span className="count">{done} of {tasks.length} done</span></div>
      <form className="entry" onSubmit={e => { e.preventDefault(); if (text.trim()) change("add"); }}>
        <input aria-label="New task" placeholder="Add a task…" value={text} disabled={busy} onChange={e => setText(e.target.value)}/>
        <button aria-label="Add task" disabled={busy || !text.trim()}><Plus size={20}/></button>
      </form>
      {error && <p role="alert">{error}</p>}
      <div className="tasklist">{tasks.map(task => <div key={task.taskId} className="between task">
        <label><input type="checkbox" checked={task.completed} disabled={busy} onChange={() => change("toggle", task)}/><span>{task.text}</span></label>
        <button aria-label={"Delete " + task.text} disabled={busy} onClick={() => change("delete", task)}><Trash2 size={16}/></button>
      </div>)}</div>
      {!tasks.length && !busy && <p className="empty">Add your first study task above.</p>}
    </section>
    {timer}
  </div>;
}

// Keep the running session alive while a note is open.
export function TimerProvider({ children }) {
  const [mode, setMode] = useState("Focus");
  const [seconds, setSeconds] = useState(1500);
  const [end, setEnd] = useState(null);
  const [busy, setBusy] = useState(false);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const duration = modes[mode] * 60;

  useEffect(() => {
    api("/timer/today").then(data => setTotal(data.totalSec)).catch(() => setError("Could not load focus time."));
  }, []);

  useEffect(() => {
    if (!end) return;
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (!left) {
        clearInterval(interval);
        stop();
      }
    }, 250);
    return () => clearInterval(interval);
  }, [end]);

  async function start() {
    setBusy(true);
    setError("");
    try {
      if (mode === "Focus") await api("/timer/start", "POST");
      setSeconds(seconds || duration);
      setEnd(Date.now() + (seconds || duration) * 1000);
    } catch {
      setError("Could not start the timer.");
    } finally {
      setBusy(false);
    }
  }

  async function stop(reset = false) {
    setEnd(null);
    if (reset) setSeconds(duration);
    if (!end || mode !== "Focus") return;
    setBusy(true);
    try {
      const elapsed = (await api("/timer/stop", "POST")).durationSec;
      setTotal(t => t + Math.floor(elapsed));
    } catch {
      setError("Session stopped. Could not save focus time.");
    } finally {
      setBusy(false);
    }
  }

  const controls = <section className="panel timer">
    <div className="between"><h2><Timer/>Focus timer</h2><span className="muted">{Math.floor(total/60)} min today</span></div>
    <div className="modes">{Object.keys(modes).map(name =>
      <button key={name} aria-pressed={mode === name} disabled={busy || !!end} onClick={() => { setMode(name); setSeconds(modes[name]*60); }}>{name}</button>
    )}</div>
    <div className="digits" role="timer">{String(Math.floor(seconds/60)).padStart(2,"0")}:{String(seconds%60).padStart(2,"0")}</div>
    <div className="row">
      <button className="primary" disabled={busy} onClick={() => end ? stop() : start()}>
        {end ? <Pause size={16}/> : <Play size={16} fill="currentColor"/>}
        {end ? "Pause" : seconds === duration ? "Start" : seconds ? "Resume" : "Restart"}
      </button>
      <button className="reset" aria-label="Reset timer" disabled={busy} onClick={() => stop(true)}><RotateCcw size={18}/></button>
    </div>
    {error && <p role="alert">{error}</p>}
  </section>;
  return <FocusTimer.Provider value={controls}>{children}</FocusTimer.Provider>;
}
