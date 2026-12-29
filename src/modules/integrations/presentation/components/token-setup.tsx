import { ExternalLink } from "@/shared/components/common/external-link";
import { messages } from "@/shared/i18n";

const text = messages.integrations.github;

export function TokenSetup() {
  return (
    <div className="max-w-[65ch] space-y-4">
      <p className="text-base font-medium">{text.setupTitle}</p>
      <ol className="list-decimal space-y-2 pl-5">
        {text.setupSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="text-muted-foreground">{text.tokenNote}</p>
      <ExternalLink href="https://github.com/settings/personal-access-tokens/new">
        {text.createToken}
      </ExternalLink>
    </div>
  );
}
