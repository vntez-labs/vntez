import { NotFoundView } from "@workspace/ui/components/not-found-view";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";

export default function NotFound() {
  return (
    <NotFoundView
      appName="VNTEZ Web"
      homeHref="/"
      docsHref={PUBLIC_CONFIG.urls.docs}
      consoleHref={PUBLIC_CONFIG.urls.console}
      idHref={PUBLIC_CONFIG.urls.iamIssuer}
    />
  );
}
