import { listJournal, listJournalTags } from "./actions";
import { JournalClient } from "./journal-client";

/** Journal — full module with search and tag filtering. */
export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string }>;
}) {
  const params = await searchParams;
  const search = params.q ?? "";
  const tag = params.tag ?? "";
  const [entries, tags] = await Promise.all([
    listJournal(search, tag),
    listJournalTags(),
  ]);
  return (
    <JournalClient
      entries={entries}
      tags={tags}
      initialSearch={search}
      initialTag={tag}
    />
  );
}
