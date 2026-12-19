import { useEffect, useRef, useState } from "react";
import { api } from "../api";

const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const hours = Array.from({length: 14}, (_,i) => i + 8);

export default function Timetable() {
  const [slots, setSlots] = useState([]);
  const [busy, setBusy] = useState(true);
  const editor = useRef(null);
  const [draft, setDraft] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    api("/timetable").then(setSlots)
      .catch(() => setError("Could not load your schedule."))
      .finally(() => setBusy(false));
  }, []);

  function edit(day, hour, label) {
    setDraft({ day, hour, label });
    setError("");
    editor.current.showModal();
  }

  async function save(event) {
    event.preventDefault();
    const { day, hour, label } = draft;
    const slot = { day, startHour: hour, endHour: hour + 1, category: "study", label: label.trim() };
    setBusy(true);
    setError("");
    try {
      await api("/timetable", "POST", slot);
      editor.current.close();
      setSlots([...slots.filter(s => s.day !== day || s.startHour !== hour), slot]);
    } catch {
      setError("Could not update your schedule.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <p className="muted mb-4">Select an hour to add or change a weekly class or study session.</p>
    {!draft.day && error && <p role="alert">{error}</p>}
    <dialog ref={editor} aria-label="Edit schedule" onCancel={e => busy && e.preventDefault()}>
      <form onSubmit={save}>
        <h2>{draft.day} at {draft.hour}:00</h2>
        <input autoFocus className="entry" aria-label="Class or study session" placeholder="Class or study session"
          value={draft.label || ""} onChange={e => setDraft({...draft, label: e.target.value})} />
        <p className="muted">Leave blank to clear this hour.</p>
        {error && <p role="alert">{error}</p>}
        <div className="row actions">
          <button type="button" disabled={busy} onClick={() => editor.current.close()}>Cancel</button>
          <button className="primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </dialog>
    <div className="schedule"><table>
      <thead><tr><th>Time</th>{days.map(day => <th key={day}>{day}</th>)}</tr></thead>
      <tbody>{hours.map(hour => <tr key={hour}><th>{hour}:00</th>
        {days.map(day => {
          const label = slots.find(s => s.day === day && s.startHour === hour)?.label || "";
          return <td key={day}><button disabled={busy} aria-label={day + " " + hour + ":00 " + label} onClick={() => edit(day,hour,label)}>{label}</button></td>;
        })}
      </tr>)}</tbody>
    </table></div>
  </>;
}
