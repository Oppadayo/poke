import type { RemoteMarkdownFile } from "@/modules/integrations/domain/git-provider";
import type { Serialized } from "@/shared/utils/serialize";
import type {
  Documentation,
  DocumentationSummary,
} from "../domain/documentation";

export type DocumentationDto = Serialized<Documentation>;
export type DocumentationSummaryDto = Serialized<DocumentationSummary>;

export interface FileListDto {
  items: (RemoteMarkdownFile & { isImported: boolean })[];
  isTruncated: boolean;
}

export interface FileResultDto {
  path: string;
  status: "imported" | "already_imported" | "failed";
  errorCode?: string;
}

export interface RefreshResultDto {
  updated: number;
  /** Titles or paths of the documents that could not be read. */
  failed: string[];
}
