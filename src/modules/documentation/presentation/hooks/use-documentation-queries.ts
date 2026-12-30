import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { DocumentationFormData } from "../../application/documentation-schemas";
import {
  documentationApi,
  type DocumentationListParams,
} from "../api/documentation-api";

const KEY = "documentation";

/** Saves provider requests, which are limited. */
const PROVIDER_STALE_TIME = 60_000;

export function useDocumentationList(params: DocumentationListParams) {
  return useQuery({
    queryKey: [KEY, "list", params],
    queryFn: () => documentationApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useRepositoryFiles(repositoryId: string) {
  return useQuery({
    queryKey: [KEY, "files", repositoryId],
    queryFn: () => documentationApi.listFiles(repositoryId),
    staleTime: PROVIDER_STALE_TIME,
  });
}

function useDocumentationMutation<Input, Output>(
  mutationFn: (input: Input) => Promise<Output>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
}

export const useSaveDocumentation = (id?: string) =>
  useDocumentationMutation(
    ({
      title,
      content,
      ...link
    }: DocumentationFormData & { linkOnly: boolean }) => {
      const { linkOnly, ...target } = link;
      const data = { title, content, ...target };
      if (!id) return documentationApi.create(data);
      return documentationApi.update(id, linkOnly ? target : data);
    },
  );

export const useImportDocumentation = () =>
  useDocumentationMutation(documentationApi.import);

export const useRefreshDocumentation = (id: string) =>
  useDocumentationMutation(() => documentationApi.refresh(id));

export const useRefreshAllDocumentation = () =>
  useDocumentationMutation(() => documentationApi.refreshAll());

export const useRemoveDocumentation = (id: string) =>
  useDocumentationMutation(() => documentationApi.remove(id));
