"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmButton } from "@/shared/components/common/confirm-button";
import { DateText } from "@/shared/components/common/date-text";
import { DetailList } from "@/shared/components/common/detail-list";
import { ExternalLink } from "@/shared/components/common/external-link";
import { PageHeader } from "@/shared/components/common/page-header";
import { RecordLink } from "@/shared/components/common/record-link";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import type { EnvironmentDto } from "../../application/environment-dtos";
import { CheckButton } from "../components/check-button";
import {
  describeCheck,
  EnvironmentStatusIndicator,
} from "../components/environment-status";
import { HealthHistory } from "../components/health-history";
import {
  useEnvironment,
  useRemoveEnvironment,
} from "../hooks/use-environment-queries";

const text = messages.environments;

export function EnvironmentDetailView({
  environment: initialData,
}: {
  environment: EnvironmentDto;
}) {
  const router = useRouter();
  const environment = useEnvironment(initialData);
  const { id, name, project, component, status, latestCheck } = environment;
  const remove = useRemoveEnvironment(id);

  const details: [string, React.ReactNode][] = [
    [
      messages.catalog.project,
      <RecordLink
        key="p"
        href={`/catalog/${project.slug}`}
        className="font-normal"
      >
        {project.name}
      </RecordLink>,
    ],
    [text.fields.component, component.name],
    [text.fields.kind, text.kinds[environment.kind]],
    [text.fields.hosting, environment.hosting ?? text.none],
    [
      text.fields.url,
      <ExternalLink key="u" href={environment.url}>
        {environment.url}
      </ExternalLink>,
    ],
    [text.fields.healthUrl, environment.healthUrl ?? text.sameAddress],
  ];

  return (
    <>
      <PageHeader
        title={name}
        description={environment.description ?? undefined}
        actions={
          <div className="flex flex-wrap gap-2">
            <CheckButton id={id} />
            <Button asChild variant="outline">
              <Link href={`/environments/${id}/edit`}>
                {messages.actions.edit}
              </Link>
            </Button>
            <ConfirmButton
              label={messages.actions.delete}
              title={text.deleteTitle(name)}
              description={text.deleteDescription}
              confirmLabel={text.deleteConfirm}
              mutation={remove}
              onDone={() => {
                toast.success(text.deleted(name));
                router.replace("/environments");
              }}
            />
          </div>
        }
      />
      <Section id="environment-status" title={text.fields.status}>
        <div role="status">
          <EnvironmentStatusIndicator status={status} />
          {/* A new address discards the status, but keeps older checks. */}
          {status !== "unchecked" && latestCheck && (
            <p className="mt-2 max-w-[65ch] text-muted-foreground">
              {describeCheck(latestCheck)}{" "}
              <span className="block">
                {text.checkedAt}{" "}
                <DateText value={latestCheck.checkedAt} withTime />
              </span>
            </p>
          )}
        </div>
      </Section>
      <Section id="environment-details" title={messages.catalog.details}>
        <DetailList items={details} />
      </Section>
      <Section id="environment-history" title={text.history}>
        <HealthHistory environmentId={id} />
      </Section>
    </>
  );
}
