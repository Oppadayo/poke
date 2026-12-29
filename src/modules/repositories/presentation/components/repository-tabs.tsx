"use client";

import { useSearchParams } from "next/navigation";
import { Tabs } from "radix-ui";
import { useEffect, useRef } from "react";
import { messages } from "@/shared/i18n";
import type { RepositoryDto } from "../../application/dtos/repository-dtos";
import { useRepository } from "../hooks/use-repository-queries";
import { ActivityPanel } from "./activity-panel";
import {
  BranchRow,
  CommitRow,
  IssueRow,
  PullRequestRow,
  ReleaseRow,
  RunRow,
  TagRow,
} from "./activity-rows";
import { ReadmePanel } from "./readme-panel";
import { RepositoryOverview } from "./repository-overview";
import { RepositorySettings } from "./repository-settings";

const text = messages.repositories;

type TabId = keyof typeof text.tabs;
const tabs = Object.entries(text.tabs) as [TabId, string][];

function renderPanel(tab: TabId, repository: RepositoryDto) {
  const { id, defaultBranch } = repository;
  switch (tab) {
    case "overview":
      return <RepositoryOverview repository={repository} />;
    case "readme":
      return <ReadmePanel repositoryId={id} />;
    case "commits":
      return (
        <ActivityPanel repositoryId={id} kind="commits">
          {(commit) => <CommitRow commit={commit} />}
        </ActivityPanel>
      );
    case "branches":
      return (
        <ActivityPanel repositoryId={id} kind="branches">
          {(branch) => (
            <BranchRow
              branch={branch}
              isDefault={branch.name === defaultBranch}
            />
          )}
        </ActivityPanel>
      );
    case "pull-requests":
      return (
        <ActivityPanel repositoryId={id} kind="pull-requests" filterByState>
          {(item) => <PullRequestRow item={item} />}
        </ActivityPanel>
      );
    case "issues":
      return (
        <ActivityPanel repositoryId={id} kind="issues" filterByState>
          {(issue) => <IssueRow issue={issue} />}
        </ActivityPanel>
      );
    case "actions":
      return (
        <ActivityPanel repositoryId={id} kind="actions">
          {(run) => <RunRow run={run} />}
        </ActivityPanel>
      );
    case "releases":
      return (
        <div className="space-y-10">
          <ActivityPanel repositoryId={id} kind="releases">
            {(release) => <ReleaseRow release={release} />}
          </ActivityPanel>
          <section aria-labelledby="repository-tags">
            <h2 id="repository-tags" className="mb-3 font-semibold">
              {text.tags}
            </h2>
            <ActivityPanel repositoryId={id} kind="tags">
              {(tag) => <TagRow tag={tag} />}
            </ActivityPanel>
          </section>
        </div>
      );
    case "settings":
      return <RepositorySettings repository={repository} />;
  }
}

/** The open tab lives in the URL. Closed tabs are not mounted or fetched. */
export function RepositoryTabs({
  repository: initialData,
}: {
  repository: RepositoryDto;
}) {
  const repository = useRepository(initialData);
  const requested = useSearchParams().get("tab");
  const active = tabs.find(([id]) => id === requested)?.[0] ?? "overview";

  const list = useRef<HTMLDivElement>(null);
  // On narrow screens the list scrolls, and a link may open any tab.
  useEffect(() => {
    list.current
      ?.querySelector(`[data-state="active"]`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  return (
    <Tabs.Root
      value={active}
      activationMode="manual"
      onValueChange={(tab) =>
        window.history.replaceState(
          null,
          "",
          tab === "overview" ? window.location.pathname : `?tab=${tab}`,
        )
      }
    >
      <Tabs.List
        ref={list}
        aria-label={text.tabList}
        className="mb-6 flex overflow-x-auto border-b"
      >
        {tabs.map(([id, label]) => (
          <Tabs.Trigger
            key={id}
            value={id}
            className="h-10 shrink-0 border-b-2 border-transparent px-3 whitespace-nowrap text-muted-foreground -outline-offset-2 hover:text-foreground data-[state=active]:border-primary data-[state=active]:font-medium data-[state=active]:text-foreground"
          >
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map(([id]) => (
        <Tabs.Content key={id} value={id}>
          {renderPanel(id, repository)}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
