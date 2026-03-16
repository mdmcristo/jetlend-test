import { API_BASE_URL } from '@/api/config'

export type WorkloadResource = 'users' | 'projects' | 'tasks'

export const resolveResourceUrl = (resource: WorkloadResource): string => {
    if (API_BASE_URL.length === 0) {
        return `/${resource}.json`
    }

    const normalizedBaseUrl = API_BASE_URL.endsWith('/')
        ? API_BASE_URL.slice(0, -1)
        : API_BASE_URL

    return `${normalizedBaseUrl}/${resource}.json`
}
