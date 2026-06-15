import { listVision, listCollections } from "./actions";
import { VisionClient } from "./vision-client";

/** Vision board — dreams with images and collections. */
export default async function VisionPage() {
  const [items, collections] = await Promise.all([
    listVision(),
    listCollections(),
  ]);
  return <VisionClient items={items} collections={collections} />;
}
