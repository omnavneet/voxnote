import Link from "next/link";
import { useState } from "react";
import { FileText, Paperclip, Sparkles, Search, Send } from "lucide-react";
import { api } from "../api";

export default function Notes({ notes, home }) {
  const [search, setSearch] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [asking, setAsking] = useState(false);
  const filtered = home ? notes.slice(0,3) : notes.filter(n =>
    [n.title, n.content, n.summary].join(" ").toLowerCase().includes(search.toLowerCase().trim()));

  async function review() {
    setReviewing(true);
    try {
      const content = notes.map(n => n.title + "\n" + n.content).join("\n\n");
      const result = await api("/notes/summarizeAll", "POST", { content });
      setAnswer(result.summary);
    } catch (err) {
      setAnswer(err.message);
    } finally {
      setReviewing(false);
    }
  }

  async function ask(e) {
    e.preventDefault();
    setAsking(true);
    try {
      const data = await api("/rag/query", "POST", { question });
      setAnswer(data.answer);
    } catch (err) {
      setAnswer(err.message);
    } finally {
      setAsking(false);
    }
  }

  return <>
    {!home && <>
      <div className="tools">
        <label className="entry"><Search size={18}/><input type="search" aria-label="Search notes" placeholder="Search notes" value={search} onChange={e => setSearch(e.target.value)}/></label>
        <form className="entry" onSubmit={ask}><Sparkles size={18}/>
          <input placeholder="Ask a question about your notes" aria-label="Ask your notes" value={question} onChange={e => setQuestion(e.target.value)}/>
          <button disabled={reviewing || asking || !question.trim()} aria-label="Ask"><Send size={18}/></button>
        </form>
      </div>
      {notes.length > 0 && <button className="link mb-4" disabled={asking || reviewing} onClick={review}>
        <Sparkles size={16}/>{reviewing ? "Summarizing…" : "Summarize all notes"}
      </button>}
      {(asking || answer) && <p className="result">{asking ? "Checking your notes…" : answer}</p>}
    </>}
    <div className="notegrid">{filtered.map((note,i) =>
      <Link key={note.noteId} className="panel note" href={"/app/notes/" + note.noteId}>
        <span className="between"><FileText className={"file tone" + i%3}/><span className="row muted">{note.attachment && <Paperclip size={16}/>}{new Date(note.updatedAt || note.createdAt).toLocaleDateString()}</span></span>
        <strong>{note.title}</strong><span className="line-clamp-2">{note.summary || note.content}</span>
      </Link>
    )}</div>
    {!filtered.length && <p className="empty">{notes.length ? "No matching notes." : "Use New note to capture your first idea."}</p>}
  </>;
}
