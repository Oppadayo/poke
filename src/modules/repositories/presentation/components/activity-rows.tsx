import type {
  RemoteBranch,
  RemoteCommit,
  RemoteIssue,
  RemotePipelineRun,
  RemotePullRequest,
  RemoteRelease,
  RemoteTag,
} from "@/modules/integrations/domain/git-provider";
import { DateText } from "@/shared/components/common/date-text";
import { ExternalLink } from "@/shared/components/common/external-link";
import { messages } from "@/shared/i18n";
import { PipelineIndicator } from "./pipeline-indicator";

const text = messages.repositories;

function Row({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <p className="font-medium wrap-anywhere">
        {href ? <ExternalLink href={href}>{title}</ExternalLink> : title}
      </p>
      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
        {children}
      </p>
    </>
  );
}

const ShortSha = ({ sha }: { sha: string }) => (
  <span className="font-mono text-xs leading-5">{sha.slice(0, 7)}</span>
);

export function CommitRow({ commit }: { commit: RemoteCommit }) {
  return (
    <Row title={commit.message || commit.sha.slice(0, 7)} href={commit.url}>
      <ShortSha sha={commit.sha} />
      {commit.author && <span>{commit.author}</span>}
      {commit.committedAt && <DateText value={commit.committedAt} withTime />}
    </Row>
  );
}

export function BranchRow({
  branch,
  isDefault,
}: {
  branch: RemoteBranch;
  isDefault: boolean;
}) {
  return (
    <Row title={branch.name}>
      <ShortSha sha={branch.sha} />
      {isDefault && <span>{text.defaultBranch}</span>}
      {branch.isProtected && <span>{text.protectedBranch}</span>}
    </Row>
  );
}

export function PullRequestRow({ item }: { item: RemotePullRequest }) {
  return (
    <Row title={item.title} href={item.url}>
      <span>#{item.number}</span>
      <span>{text.states[item.state]}</span>
      {item.author && <span>{item.author}</span>}
      <span className="font-mono text-xs leading-5 wrap-anywhere">
        {item.sourceBranch} → {item.targetBranch}
      </span>
      <DateText value={item.createdAt} />
    </Row>
  );
}

export function IssueRow({ issue }: { issue: RemoteIssue }) {
  return (
    <Row title={issue.title} href={issue.url}>
      <span>#{issue.number}</span>
      <span>{text.states[issue.state]}</span>
      {issue.author && <span>{issue.author}</span>}
      <DateText value={issue.createdAt} />
    </Row>
  );
}

export function RunRow({ run }: { run: RemotePipelineRun }) {
  return (
    <Row title={run.title} href={run.url}>
      <PipelineIndicator status={run.status} />
      <span>{run.name}</span>
      {run.branch && (
        <span className="font-mono text-xs leading-5 wrap-anywhere">
          {run.branch}
        </span>
      )}
      <DateText value={run.createdAt} withTime />
    </Row>
  );
}

export function ReleaseRow({ release }: { release: RemoteRelease }) {
  return (
    <Row title={release.name} href={release.url}>
      <span className="font-mono text-xs leading-5">{release.tag}</span>
      {release.isPrerelease && <span>{text.prerelease}</span>}
      {release.isDraft && <span>{text.draft}</span>}
      {release.publishedAt && <DateText value={release.publishedAt} />}
    </Row>
  );
}

export function TagRow({ tag }: { tag: RemoteTag }) {
  return (
    <Row title={tag.name}>
      <ShortSha sha={tag.sha} />
    </Row>
  );
}
