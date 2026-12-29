import type { RemoteRepository } from "@/modules/integrations/domain/git-provider";
import type { Page } from "@/shared/types/page";
import { serialize, type Serialized } from "@/shared/utils/serialize";
import type { Repository } from "../../domain/repository";

export type RepositoryDto = Serialized<Repository>;

export interface RepositoryListDto extends Page<RepositoryDto> {
  /** Languages available as filters. */
  languages: string[];
}

export interface AvailableRepositoryDto extends RemoteRepository {
  isImported: boolean;
}

export interface ImportResultDto {
  fullName: string;
  status: "imported" | "already_imported" | "failed";
  /** Why the import failed, or why its project could not be created. */
  errorCode?: string;
}

export const toRepositoryDto = (repository: Repository): RepositoryDto =>
  serialize(repository);
