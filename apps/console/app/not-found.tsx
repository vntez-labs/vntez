import { NotFoundView } from "@workspace/ui/components/not-found-view";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";

export default function NotFound() {
  return (
    <NotFoundView
      appName="VNTEZ Console"
      homeHref="/"
      docsHref={PUBLIC_CONFIG.urls.docs}
      consoleHref="/"
      idHref={PUBLIC_CONFIG.urls.iamIssuer}
    />
  );
}
