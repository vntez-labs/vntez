"use client";

import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";

const TS_CODE = `const res = await fetch("https://iam.hnamhocit.workers.dev/oauth/token", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    grant_type: "authorization_code",
    code: authCode,
    client_id: "your-app-id",
    redirect_uri: "https://yourapp.example/callback",
    code_verifier: pkceVerifier,
  }),
});

const token = await res.json();`;

const CURL_CODE = `curl -X POST https://iam.hnamhocit.workers.dev/oauth/token \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "grant_type=authorization_code" \\
  -d "code=YOUR_AUTH_CODE" \\
  -d "client_id=your-app-id" \\
  -d "redirect_uri=https://yourapp.example/callback" \\
  -d "code_verifier=YOUR_PKCE_VERIFIER"`;

const PY_CODE = `import requests

res = requests.post(
    "https://iam.hnamhocit.workers.dev/oauth/token",
    data={
        "grant_type": "authorization_code",
        "code": auth_code,
        "client_id": "your-app-id",
        "redirect_uri": "https://yourapp.example/callback",
        "code_verifier": pkce_verifier,
    },
    timeout=10,
)
token = res.json()`;

const GO_CODE = `form := url.Values{
    "grant_type":    {"authorization_code"},
    "code":          {authCode},
    "client_id":     {"your-app-id"},
    "redirect_uri":  {"https://yourapp.example/callback"},
    "code_verifier": {pkceVerifier},
}
resp, err := http.PostForm(
    "https://iam.hnamhocit.workers.dev/oauth/token",
    form,
)`;

export function QuickstartShowcase() {
  return (
    <Tabs items={["TypeScript", "cURL", "Python", "Go"]} className="my-0">
      <Tab value="TypeScript">
        <DynamicCodeBlock lang="typescript" code={TS_CODE} />
      </Tab>
      <Tab value="cURL">
        <DynamicCodeBlock lang="bash" code={CURL_CODE} />
      </Tab>
      <Tab value="Python">
        <DynamicCodeBlock lang="python" code={PY_CODE} />
      </Tab>
      <Tab value="Go">
        <DynamicCodeBlock lang="go" code={GO_CODE} />
      </Tab>
    </Tabs>
  );
}
