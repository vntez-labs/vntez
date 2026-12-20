"use client";

import { Button } from "@workspace/ui/components/button";
import { AppIntegrationSnippet, type AppClientType } from "../../ui/app-integration-snippet";

export function CreatedSecretDialog({
  appId,
  clientType,
  secret,
  onDone,
}: {
  appId: string;
  clientType: AppClientType;
  secret?: string;
  onDone: () => void;
}) {
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="created-secret-title" className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-auto w-full max-w-3xl space-y-4 rounded-xl border border-border bg-background p-5 shadow-xl">
        <div>
          <h2 id="created-secret-title" className="font-semibold">Application created</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Client ID <code>{appId}</code> is also the IAM application ID.
          </p>
        </div>
        <AppIntegrationSnippet appId={appId} clientType={clientType} secret={secret} />
        <div className="flex justify-end">
          <Button type="button" size="sm" onClick={onDone}>Open application settings</Button>
        </div>
      </div>
    </div>
  );
}
