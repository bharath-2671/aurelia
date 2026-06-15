import { listNotes } from "./actions";
import { NotesClient } from "./notes-client";

/** Notes — quick categorized, pinnable notes. */
export default async function NotesPage() {
  const notes = await listNotes();
  return <NotesClient notes={notes} />;
}
