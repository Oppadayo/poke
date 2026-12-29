"use client";

import Image from "next/image";
import { useState } from "react";
import { getErrorMessage } from "@/shared/api/api-client";
import { DateText } from "@/shared/components/common/date-text";
import { DetailList } from "@/shared/components/common/detail-list";
import { ConfirmDialog } from "@/shared/components/common/dialogs";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import type { IntegrationStatusDto } from "../../application/integration-dtos";
import { useConnect, useDisconnect } from "../hooks/use-integration";
import { IntegrationIndicator } from "./integration-indicator";

const text = messages.integrations.github;

export function GitHubConnection({ status }: { status: IntegrationStatusDto }) {
  const connect = useConnect();
  const disconnect = useDisconnect();
  const [isOpen, setIsOpen] = useState(false);
  const { integration } = status;
  const isActive = integration && integration.status !== "disconnected";
  const [label, pendingLabel] = isActive
    ? [text.validate, text.validating]
    : [text.connect, text.connecting];

  return (
    <div className="space-y-6">
      {isActive ? (
        <DetailList
          items={[
            [
              text.status,
              <IntegrationIndicator key="status" status={status} />,
            ],
            [
              text.account,
              <span key="account" className="inline-flex items-center gap-2">
                {integration.avatarUrl && (
                  <Image
                    src={integration.avatarUrl}
                    alt=""
                    width={20}
                    height={20}
                    unoptimized
                    className="rounded-full"
                  />
                )}
                {integration.username}
              </span>,
            ],
            [
              text.lastSync,
              integration.lastSyncAt ? (
                <DateText key="sync" value={integration.lastSyncAt} withTime />
              ) : (
                text.never
              ),
            ],
          ]}
        />
      ) : (
        <p className="max-w-[65ch]">{text.readyHint}</p>
      )}
      {integration?.status === "unauthorized" && (
        <p className="max-w-[65ch] text-destructive">{text.unauthorizedHint}</p>
      )}
      {connect.isError && (
        <p role="alert" className="max-w-[65ch] text-destructive">
          {getErrorMessage(connect.error)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={isActive ? "outline" : "default"}
          disabled={connect.isPending}
          onClick={() => connect.mutate()}
        >
          {connect.isPending ? pendingLabel : label}
        </Button>
        {isActive && (
          <Button
            variant="destructive"
            onClick={() => {
              disconnect.reset();
              setIsOpen(true);
            }}
          >
            {text.disconnect}
          </Button>
        )}
      </div>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={text.disconnectTitle}
        description={text.disconnectDescription}
        error={
          disconnect.isError ? getErrorMessage(disconnect.error) : undefined
        }
        confirm={{
          label: text.disconnect,
          pendingLabel: text.disconnecting,
          isPending: disconnect.isPending,
          onConfirm: () =>
            disconnect.mutate(undefined, { onSuccess: () => setIsOpen(false) }),
        }}
      />
    </div>
  );
}
