import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [notes, setNotes] = useState([]);
  const [body, setBody] = useState('');
  const [status, setStatus] = useState('Loading notes...');

  async function loadNotes() {
    const response = await fetch(`${apiUrl}/notes`);
    const data = await response.json();
    setNotes(data);
    setStatus(`${data.length} notes loaded from Postgres`);
  }

  async function createNote(event) {
    event.preventDefault();

    const text = body.trim();
    if (!text) return;

    const response = await fetch(`${apiUrl}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: text }),
    });

    if (!response.ok) {
      setStatus('Could not save the note');
      return;
    }

    setBody('');
    await loadNotes();
  }

  async function deleteNote(id) {
    await fetch(`${apiUrl}/notes/${id}`, { method: 'DELETE' });
    await loadNotes();
  }

  useEffect(() => {
    loadNotes().catch(() => {
      setStatus('API unavailable. Check docker compose logs api');
    });
  }, []);

  return (
    <main className="shell">
      <section className="panel">
        <p className="eyebrow">Docker Notes Lab</p>
        <h1>Frontend, API and Postgres in three containers.</h1>
        <p className="summary">
          Create a note, stop the stack, start it again, and see how the named
          Docker volume keeps your data alive.
        </p>

        <form className="note-form" onSubmit={createNote}>
          <input
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Write a note to store in Postgres"
            aria-label="Note text"
          />
          <button type="submit">Save</button>
        </form>

        <div className="status">{status}</div>
      </section>

      <section className="notes" aria-label="Saved notes">
        {notes.map((note) => (
          <article className="note" key={note.id}>
            <p>{note.body}</p>
            <div>
              <time dateTime={note.created_at}>
                {new Date(note.created_at).toLocaleString()}
              </time>
              <button type="button" onClick={() => deleteNote(note.id)}>
                Delete
              </button>
            </div>
          </article>
        ))}

        {notes.length === 0 && (
          <div className="empty">No notes yet. Add one to test the stack.</div>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
