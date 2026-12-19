import { complete } from "../services/groq.js";
import { getAllNotes, createNote, updateNote, getNoteById, deleteNote } from "../services/notes.store.js";
import { deleteEmbedding, storeEmbedding } from "../services/embedding.service.js";
import { uploadFile, deleteFile, getSignedUrl } from "../services/files.service.js";
import { randomUUID } from "crypto";

export async function fetchNotes(req, res) {
  try {
    const userId = req.user?.sub;
    const notes = await getAllNotes(userId);
    res.json(notes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
}

export async function addNote(req, res) {
  try {
    const userId = req.user?.sub;
    const { title, content, type, summary } = req.body;
    const file = req.file;

    if (!title || !content || !type) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const noteId = randomUUID();
    let attachment = null;

    // 1. Upload file if present
    if (file) {
      attachment = await uploadFile({ userId, noteId, file });
    }

    // 2. Save note to DB
    const savedNote = await createNote(userId, {
      noteId,
      title,
      content,
      type,
      attachment,
      summary: summary || null,
    });

    res.status(201).json(await indexNote(savedNote));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create note" });
  }
}

// A search outage must not prompt a second save after DynamoDB has committed.
async function indexNote(note) {
  try {
    await storeEmbedding(note);
    return note;
  } catch (error) {
    console.error("Note indexing failed", error.name);
    return { ...note, warning: "Saved. AI search may not reflect this version yet." };
  }
}

export async function editNote(req, res) {
  const { title, content, summary } = req.body;
  if (typeof title !== "string" || !title.trim() || typeof content !== "string" ||
      !content.trim() || (summary != null && typeof summary !== "string")) {
    return res.status(400).json({ error: "Enter a title and note text." });
  }
  try {
    const saved = await updateNote(req.user.sub, req.params.noteId, { title, content, summary });
    res.json(await indexNote(saved));
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      return res.status(404).json({ error: "This note no longer exists." });
    }
    res.status(500).json({ error: "Could not save changes. Try again." });
  }
}

export async function fetchNoteById(req, res) {
  try {
    const userId = req.user?.sub;
    const { noteId } = req.params;
    const note = await getNoteById(userId, noteId);

    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    if (note.attachment?.key) {
      note.attachment.url = await getSignedUrl(note.attachment.key);
    }
    res.json(note);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch note" });
  }
}

export async function deleteNoteById(req, res) {
  try {
    const userId = req.user.sub;
    const { noteId } = req.params;

    const note = await getNoteById(userId, noteId);
    if (!note) return res.status(404).json({ error: "Not found" });

    if (note.attachment?.key) {
      await deleteFile(note.attachment.key);
    }
    await deleteNote(userId, noteId);
    await deleteEmbedding(noteId, userId);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Delete failed" });
  }
}

export async function summarizeNote(req, res) {
  const { content, quiz } = req.body;
  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ error: "Add some note text first." });
  }

  const instructions = quiz
    ? "Write three short, numbered recall questions based only on these notes. Leave out answers."
    : "Summarize the key concepts in these study notes in 3 to 4 short lines. Preserve important terms and formulas.";
  res.json({ summary: await complete(instructions, content) });
}
