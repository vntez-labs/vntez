import type { Locale } from "@workspace/langs";
import type { TrustMessages } from "@workspace/langs/trust";
import { withLocale } from "@/lib/i18n";

type PolicyLinks = TrustMessages["policies"];
type PolicyItem = PolicyLinks["platform"][number];

function localizeLinks(locale: Locale, items: PolicyItem[]) {
  return items.map(({ title, description, path }) => ({
    title,
    desc: description,
    href: withLocale(path, locale),
  }));
}

export function getTrustHomeContent(locale: Locale, policies: PolicyLinks) {
  return {
    platformPolicies: localizeLinks(locale, policies.platform),
    securityLinks: localizeLinks(locale, policies.security),
    commitmentLinks: localizeLinks(locale, policies.commitments),
  };
}
