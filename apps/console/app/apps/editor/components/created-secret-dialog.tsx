"use client";

import { Button } from "@workspace/ui/components/button";
import { toast } from "@workspace/ui/components/toaster";

export function CreatedSecretDialog({ secret, prefix, onDone }: { secret: string; prefix?: string; onDone: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="created-secret-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg space-y-3 rounded-xl border border-border bg-background p-5 shadow-xl">
        <h2 id="created-secret-title" className="font-semibold">Application created</h2>
        <p className="text-sm text-muted-foreground">Copy this client secret now. It will not be shown again.</p>
        {prefix && <p className="text-xs text-muted-foreground">Stored prefix: <code>{prefix}</code></p>}
        <code className="block break-all rounded-lg bg-secondary p-3 text-xs">{secret}</code>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(secret).then(() => toast.success("Secret copied"))}>Copy secret</Button>
          <Button type="button" size="sm" onClick={onDone}>Done</Button>
        </div>
      </div>
    </div>
  );
}
