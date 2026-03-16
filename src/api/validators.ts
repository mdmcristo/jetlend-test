import type { ApiResponse } from '@/types/domain'

export const isApiResponse = <TData>(value: unknown): value is ApiResponse<TData> => {
    if (typeof value !== 'object' || value === null) {
        return false
    }

    const response = value as Partial<ApiResponse<TData>>

    return (response.status === 'OK' || response.status === 'ERROR') && 'data' in response
}
