"use client";

import { useState } from "react";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";

export function AnalyticsCreateForm({
  pending,
  onCreate,
}: {
  pending: boolean;
  onCreate: (input: { name: string; timezone: string }) => void;
}) {
  const [name, setName] = useState("VNTEZ Console");
  const [timezone, setTimezone] = useState("UTC");

  return (
    <form
      className="console-panel max-w-2xl p-5"
      onSubmit={(event) => {
        event.preventDefault();
        onCreate({ name: name.trim(), timezone: timezone.trim() });
      }}
    >
      <h2 className="console-panel-heading">Create the Analytics project</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        This creates one project for the Console IAM application. You can change its name and reporting timezone later.
      </p>
      <label className="mt-5 block space-y-1.5 text-sm font-medium">
        Project name
        <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required />
      </label>
      <label className="mt-4 block space-y-1.5 text-sm font-medium">
        Reporting timezone
        <Input value={timezone} onChange={(event) => setTimezone(event.target.value)} placeholder="Asia/Ho_Chi_Minh" required />
        <span className="block text-xs font-normal text-muted-foreground">Use an IANA timezone such as Asia/Ho_Chi_Minh or UTC.</span>
      </label>
      <Button className="mt-5" type="submit" disabled={pending || !name.trim() || !timezone.trim()}>
        {pending ? "Creating…" : "Create project and integration key"}
      </Button>
    </form>
  );
}
