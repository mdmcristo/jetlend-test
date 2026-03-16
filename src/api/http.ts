import { DEFAULT_HEADERS } from '@/api/config'
import { resolveResourceUrl, type WorkloadResource } from '@/api/endpoints'
import { isApiResponse } from '@/api/validators'

const requestResource = async (
    url: string,
    resource: WorkloadResource,
    signal?: AbortSignal
): Promise<Response> => {
    try {
        return await fetch(url, {
            method: 'GET',
            headers: DEFAULT_HEADERS,
            signal,
        })
    } catch (error) {
        throw new Error(`Не удалось выполнить запрос к ресурсу "${resource}".`, { cause: error })
    }
}

const ensureSuccessfulResponse = (response: Response, resource: WorkloadResource): void => {
    if (!response.ok) {
        throw new Error(`Ресурс "${resource}" вернул HTTP ${response.status}.`)
    }
}

const parseResponsePayload = async (
    response: Response,
    resource: WorkloadResource
): Promise<unknown> => {
    try {
        return await response.json()
    } catch (error) {
        throw new Error(`Ресурс "${resource}" вернул невалидный JSON.`, { cause: error })
    }
}

const extractCollectionData = <TEntity>(
    payload: unknown,
    resource: WorkloadResource
): TEntity[] => {
    if (!isApiResponse<TEntity[]>(payload) || payload.status !== 'OK' || !Array.isArray(payload.data)) {
        throw new Error(`Ресурс "${resource}" вернул ответ в неверном формате.`)
    }

    return payload.data
}

export const fetchCollection = async <TEntity>(
    resource: WorkloadResource,
    signal?: AbortSignal
): Promise<TEntity[]> => {
    const url = resolveResourceUrl(resource)
    const response = await requestResource(url, resource, signal)
    ensureSuccessfulResponse(response, resource)
    const payload = await parseResponsePayload(response, resource)

    return extractCollectionData<TEntity>(payload, resource)
}
