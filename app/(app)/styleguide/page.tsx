"use client";

import { useState } from "react";
import { Target, Sparkles, BookHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea, Select } from "@/components/ui/field";
import { Card } from "@/components/ui/card";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonList } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SuccessBurst } from "@/components/ui/success-burst";
import { useToast } from "@/components/ui/toast";
import {
  PageHeader,
  ProgressRing,
  Badge,
} from "@/components/ui/primitives";

/**
 * Internal reference gallery for the Aurelia component kit. Not linked in the
 * app nav — a place to see every surface in the dawn-sky language at once.
 */
export default function StyleguidePage() {
  const toast = useToast();
  const [sheet, setSheet] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [burst, setBurst] = useState(false);

  return (
    <div className="space-y-10">
      <PageHeader title="The kit" subtitle="Every surface, one language" />

      <section className="space-y-3">
        <p className="text-caption uppercase tracking-widest text-moon-faint">Buttons</p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => toast("Saved.")}>Primary</Button>
          <Button variant="soft" onClick={() => toast("Done.", "celebrate")}>Soft</Button>
          <Button variant="ghost" onClick={() => toast("Something went wrong.", "error")}>Ghost</Button>
          <Button loading>Loading</Button>
        </div>
      </section>

      <section className="space-y-3">
        <p className="text-caption uppercase tracking-widest text-moon-faint">Inputs</p>
        <Input id="d1" label="A field" placeholder="Type here" />
        <Textarea id="d2" label="A longer thought" placeholder="Write freely" />
        <Select id="d3" label="A choice" defaultValue="dawn">
          <option className="bg-night-800" value="dawn">Dawn</option>
          <option className="bg-night-800" value="dusk">Dusk</option>
        </Select>
      </section>

      <section className="space-y-3">
        <p className="text-caption uppercase tracking-widest text-moon-faint">Cards &amp; data</p>
        <Card accent="#B98AD9">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-title text-moon">Run a half marathon</p>
              <div className="mt-2 flex gap-2">
                <Badge tone="high">High</Badge>
                <Badge tone="accent">Health</Badge>
              </div>
            </div>
            <ProgressRing value={68}>68%</ProgressRing>
          </div>
        </Card>
        <Card variant="strong">A strong glass surface.</Card>
      </section>

      <section className="space-y-3">
        <p className="text-caption uppercase tracking-widest text-moon-faint">Overlays</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="soft" onClick={() => setSheet(true)}>Open sheet</Button>
          <Button variant="soft" onClick={() => setConfirm(true)}>Confirm dialog</Button>
          <Button variant="soft" onClick={() => { setBurst(true); setTimeout(() => setBurst(false), 1500); }}>
            Celebrate
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <p className="text-caption uppercase tracking-widest text-moon-faint">Loading</p>
        <SkeletonList count={2} />
      </section>

      <section className="space-y-3">
        <p className="text-caption uppercase tracking-widest text-moon-faint">Empty state</p>
        <Card className="!p-0">
          <EmptyState
            icon={Target}
            title="No goals yet"
            description="Let's create your first dream. Every big thing starts as a small intention."
            action={<Button>Create your first goal</Button>}
          />
        </Card>
      </section>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="New goal">
        <div className="space-y-4">
          <Input id="s1" label="What are you reaching for?" placeholder="Name your goal" />
          <Textarea id="s2" label="Why it matters" placeholder="A line for yourself" />
          <Button className="w-full" onClick={() => { setSheet(false); toast("Goal created."); }}>
            Create goal
          </Button>
        </div>
      </Sheet>

      <ConfirmDialog
        open={confirm}
        title="Delete this goal?"
        description="This goal and its milestones will be removed from your sky. This can't be undone."
        onCancel={() => setConfirm(false)}
        onConfirm={() => { setConfirm(false); toast("Goal deleted."); }}
      />

      <SuccessBurst show={burst}>
        <Sparkles className="mx-auto mb-2 text-dawn-200" />
        <p className="font-display text-title text-moon">Beautifully done</p>
      </SuccessBurst>
    </div>
  );
}
