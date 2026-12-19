"use client";

import { useEffect, useState } from "react";
import { BookOpen, LayoutGrid, NotebookPen, CalendarDays, Images, UserRound, LogOut, Plus, ArrowRight, FileText } from "lucide-react";
import { api } from "./api";
import HomeContent from "./components/HomeContent";
import Timetable from "./components/Timetable";
import Notes from "./components/notes";
import Gallery from "./components/gallery";
import Profile from "./components/profile";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

const tabs = { Overview: LayoutGrid, Notes: NotebookPen, Schedule: CalendarDays, Gallery: Images };

export default function Workspace() {
  const page = useSearchParams().get("tab") || "Overview";
  const [date, setDate] = useState(null);
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setDate(new Date());
    api("/notes").then(items =>
      setNotes(items.sort((a,b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt)))
    ).catch(() => setError("Could not load notes. Refresh to try again."));
  }, []);

  function navigate(next) {
    window.history.pushState(null, "", next === "Overview" ? "/app" : "/app?tab=" + next);
    window.scrollTo(0, 0);
  }

  async function logout() {
    try {
      await api("/auth/logout", "POST");
      window.location.assign("/sign-in");
    } catch {
      setError("Could not sign out. Try again.");
    }
  }

  const home = page === "Overview";
  const hour = date?.getHours();
  const greeting = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const newNote = <Link className="primary" href="/app/notes/new"><Plus size={18}/>New note</Link>;

  return <>
    <header className="mast"><div className="wrap">
      <button className="brand" onClick={() => navigate("Overview")}><BookOpen size={32} strokeWidth={2.6}/>VoxNote</button>
      <nav>{Object.entries(tabs).map(([name, Icon]) =>
        <button key={name} aria-current={page === name ? "page" : undefined} onClick={() => navigate(name)}><Icon size={18}/>{name}</button>
      )}</nav>
      <div className="row">
        <button aria-label="Account settings" onClick={() => navigate("Account")}><UserRound/></button>
        <button aria-label="Sign out" onClick={logout}><LogOut size={20}/></button>
      </div>
    </div></header>
    <main className="wrap">
      {error && <p role="alert">{error}</p>}
      {home ? <section className="hero">
        <div className="date"><CalendarDays size={17}/>{date?.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</div>
        <h1>{date ? "Good " + greeting + "!" : "Welcome!"}</h1>
        {newNote}
      </section> : <div className="between heading"><h1>{page}</h1>{page === "Notes" && newNote}</div>}
      <div hidden={!home}><HomeContent/></div>
      {home && <section className="recent">
        <div className="between"><h2><FileText/>Recent notes</h2><button className="link" onClick={() => navigate("Notes")}>View all <ArrowRight size={16}/></button></div>
      </section>}
      {(home || page === "Notes") && <Notes key={page} home={home} notes={notes}/>}
      {page === "Schedule" && <Timetable/>}
      {page === "Gallery" && <Gallery/>}
      {page === "Account" && <Profile/>}
    </main>
  </>;
}
