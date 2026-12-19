import { BookOpen, NotebookPen, Sparkles, CalendarClock, ArrowRight } from "lucide-react";

export default function Landing() {
  return <main className="landing">
    <header className="mast"><div className="wrap">
      <a href="/" className="brand row"><BookOpen size={32} strokeWidth={2.6}/>VoxNote</a>
      <div className="row"><a href="/sign-in">Sign in</a><a href="/sign-up" className="primary">Get started</a></div>
    </div></header>
    <section className="welcome">
      <h1>A quiet place to study.</h1>
      <p>Keep your class notes together, turn them into practice questions, and plan your next study session.</p>
      <a className="primary" href="/sign-up">Create your account <ArrowRight size={18}/></a>
      <div className="landscape" aria-hidden="true"/>
    </section>
    <section aria-label="Features" className="benefits wrap">
      <article><NotebookPen/><h2>Write and organize</h2><p>Take full-page notes, attach lecture slides, and search by keyword.</p></article>
      <article><Sparkles/><h2>Review your notes</h2><p>Summarize a lecture or quiz yourself with questions drawn from your notes.</p></article>
      <article><CalendarClock/><h2>Make time to focus</h2><p>Plan your week, check off tasks, and study in timed sessions with breaks.</p></article>
    </section>
  </main>;
}
