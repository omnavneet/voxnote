"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Brain, Paperclip, Sparkles, Trash2, X } from "lucide-react";
import { api } from "../../api";

const library = "/app?tab=Notes";

export default function NotePage() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id === "new") return;
    let active = true;
    api("/notes/" + encodeURIComponent(id))
      .then(data => { if (active) setNote(data); })
      .catch(() => { if (active) setError("Could not open this note. Refresh to try again."); });
    return () => { active = false; };
  }, [id]);

  if (id === "new") return <Editor key="new" initial={{}}/>;
  if (!note || note.noteId !== id) return <main className="wrap">
    <a href={library} className="link"><ArrowLeft size={16}/>All notes</a>
    <p className="empty">{error || "Opening note…"}</p>
  </main>;
  return <Editor key={id} initial={note}/>;
}

function Editor({ initial }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [title, setTitle] = useState(initial.title || "");
  const [content, setContent] = useState(initial.content || "");
  const [summary, setSummary] = useState(initial.summary || "");
  const [quiz, setQuiz] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("index") === "pending"
      ? "Saved. AI search may not reflect this version yet." : ""
  );
  const dirty = title !== (saved.title || "") || content !== (saved.content || "") ||
    summary !== (saved.summary || "") || !!file;
  const canSave = dirty && !busy && title.trim() && content.trim();
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const attachment = saved.attachment;

  useEffect(() => {
    if (!dirty) return;
    function warn(event) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save() {
    if (!canSave) return;
    setBusy("save");
    setError("");
    try {
      const data = { title: title.trim(), content, summary };
      const form = new FormData();
      Object.entries(data).forEach(([key,value]) => form.append(key,value));
      let result;
      if (saved.noteId) {
        result = await api("/notes/" + saved.noteId, "PUT", form);
        result.attachment = attachment;
      } else {
        form.append("type", "text");
        if (file) form.append("file",file);
        result = await api("/notes", "POST", form);
      }
      setSaved(result);
      setTitle(result.title);
      setContent(result.content);
      setSummary(result.summary || "");
      setFile(null);
      setWarning(result.warning || "");
      if (!saved.noteId) {
        router.replace("/app/notes/" + result.noteId + (result.warning ? "?index=pending" : ""), { scroll: false });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function remove() {
    if (!window.confirm("Delete this note and its attachment permanently?")) return;
    setBusy("delete");
    try {
      await api("/notes/" + saved.noteId, "DELETE");
      router.replace(library);
    } catch (err) {
      setBusy("");
      setError(err.message);
    }
  }

  async function study(mode) {
    setBusy(mode);
    setError("");
    try {
      const result = await api("/notes/summarize", "POST", { content, quiz: mode === "quiz" });
      if (mode === "quiz") setQuiz(result.summary);
      else setSummary(result.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  return <main className="notebook" onKeyDown={e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      save();
    }
  }}>
    <header><div className="wrap between">
      <button disabled={!!busy} onClick={() => {
        if (!dirty || window.confirm("Leave without saving your changes?")) router.push(library);
      }}><ArrowLeft size={18}/>All notes</button>
      <div className="row">
        <span className="muted status" role="status">{dirty ? "Unsaved changes" : saved.noteId ? "Saved" : "New note"}</span>
        <button className="primary" disabled={!canSave} onClick={save}>
          {busy === "save" ? "Saving…" : saved.noteId ? "Save changes" : "Save note"}
        </button>
        {saved.noteId && <button disabled={!!busy} aria-label="Delete note" className="danger" onClick={remove}><Trash2 size={18}/></button>}
      </div>
    </div></header>
    <article className="paper">
      <textarea rows={1} className="noteTitle" placeholder="Untitled note" aria-label="Note title"
        value={title} disabled={!!busy} onChange={e => setTitle(e.target.value.replace(/[\n\r]+/g," "))}/>
      <div className="writingTools">
        <span className="muted">{words} {words === 1 ? "word" : "words"}</span>
        {!saved.noteId && <label className="attach"><Paperclip size={16}/>Attach file
          <input type="file" disabled={!!busy} aria-label="Attach file" onChange={e => {
            const next = e.target.files[0];
            if (next?.size > 10 * 1024 * 1024) {
              setError("Choose a file of 10 MB or less.");
              return;
            }
            setError("");
            setFile(next);
          }}/>
        </label>}
        <button disabled={!!busy || !content.trim()} onClick={() => study("summary")}><Sparkles size={16}/>{busy === "summary" ? "Summarizing…" : "Summarize"}</button>
        <button disabled={!!busy || !content.trim()} onClick={() => study("quiz")}><Brain size={16}/>{busy === "quiz" ? "Writing…" : "Quiz me"}</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {warning && <p role="status">{warning}</p>}
      {file && <button className="link" onClick={() => setFile(null)}>{file.name}<X size={16}/></button>}
      {attachment?.url && <details>
        <summary>{attachment.filename}</summary>
        {attachment.mimetype?.startsWith("image/") && <img alt={attachment.filename} src={attachment.url}/>}
        {attachment.mimetype === "application/pdf" && <embed className="w-full h-96" type="application/pdf" src={attachment.url}/>}
        <a className="link" href={attachment.url} target="_blank" rel="noreferrer">Open attachment</a>
      </details>}
      {quiz && <section className="result"><div className="between"><strong>Practice questions</strong><button aria-label="Dismiss quiz" onClick={() => setQuiz("")}><X size={16}/></button></div>{quiz}</section>}
      {summary && <details className="result" open><summary>Summary</summary>{summary}</details>}
      <textarea className="noteBody" placeholder="Start writing or paste your notes here…" aria-label="Note text"
        disabled={!!busy} value={content} onChange={e => {
          setContent(e.target.value);
          setSummary("");
          setQuiz("");
        }}/>
    </article>
  </main>;
}
