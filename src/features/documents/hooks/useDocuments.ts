import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  createDocument,
  deleteDocument,
  getDocumentById,
  listDocuments,
  logDocumentAccess,
  type ListDocumentsParams,
} from '@/features/documents/services/documentService'
import { invalidateCache, cacheKeys } from '@/shared/lib/cache'
import { useTranslation } from '@/shared/i18n/useTranslation'
import type { TablesInsert } from '@/shared/types/database.types'

const QUERY_KEY = 'documents'

export function useDocumentsList(params: ListDocumentsParams) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', params],
    queryFn: () => listDocuments(params),
  })
}

export function useDocumentById(id: string | undefined) {
  return useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: () => getDocumentById(id as string),
    enabled: !!id,
  })
}

export function useCreateDocument() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (input: TablesInsert<'documents'>) => createDocument(input),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      await invalidateCache(cacheKeys.documentList)
      toast.success(t('documents.uploadedToast'))
    },
    onError: () => toast.error(t('documents.uploadError')),
  })
}

export function useDeleteDocument() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (id: string) => deleteDocument(id),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      await invalidateCache(cacheKeys.documentList)
      toast.success(t('documents.deletedToast'))
    },
    onError: () => toast.error(t('documents.deleteError')),
  })
}

export function useLogDocumentAccess() {
  return useMutation({
    mutationFn: ({ documentId, accessedBy, action }: { documentId: string; accessedBy: string; action: 'view' | 'download' }) =>
      logDocumentAccess(documentId, accessedBy, action),
  })
}
