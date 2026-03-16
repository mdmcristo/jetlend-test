import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import type { ApiResponse, User } from '@/types/domain'

type MockedResponse = Pick<Response, 'ok' | 'status' | 'json'>

const createResponse = (value: MockedResponse): Response => value as Response

jest.mock('@/api/config', () => ({
    DEFAULT_HEADERS: { Accept: 'application/json' },
    API_BASE_URL: '',
}))

const getFetchCollection = async () => (await import('@/api/http')).fetchCollection

describe('fetchCollection', () => {
    const fetchMock = jest.fn<typeof fetch>()

    beforeEach(() => {
        fetchMock.mockReset()
        globalThis.fetch = fetchMock
    })

    it('возвращает коллекцию при валидном ответе API', async () => {
        const signal = new AbortController().signal
        const users: User[] = [{ id: 1, name: 'Ivan' }]
        const payload: ApiResponse<User[]> = { status: 'OK', data: users }

        fetchMock.mockResolvedValue(
            createResponse({
                ok: true,
                status: 200,
                json: async () => payload,
            })
        )

        const fetchCollection = await getFetchCollection()
        const result = await fetchCollection<User>('users', signal)

        expect(result).toEqual(users)
        expect(fetchMock).toHaveBeenCalledTimes(1)
        expect(fetchMock).toHaveBeenCalledWith('/users.json', {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal,
        })
    })

    it('бросает ошибку, если сетевой запрос завершился неуспешно', async () => {
        fetchMock.mockRejectedValue(new Error('Network down'))
        const fetchCollection = await getFetchCollection()

        await expect(fetchCollection('users')).rejects.toThrow(
            'Не удалось выполнить запрос к ресурсу "users".'
        )
    })

    it('бросает ошибку при неуспешном HTTP статусе', async () => {
        fetchMock.mockResolvedValue(
            createResponse({
                ok: false,
                status: 500,
                json: async () => ({ status: 'OK', data: [] }),
            })
        )
        const fetchCollection = await getFetchCollection()

        await expect(fetchCollection('users')).rejects.toThrow('Ресурс "users" вернул HTTP 500.')
    })

    it('бросает ошибку при невалидном JSON', async () => {
        fetchMock.mockResolvedValue(
            createResponse({
                ok: true,
                status: 200,
                json: async () => {
                    throw new Error('Unexpected token')
                },
            })
        )
        const fetchCollection = await getFetchCollection()

        await expect(fetchCollection('users')).rejects.toThrow(
            'Ресурс "users" вернул невалидный JSON.'
        )
    })

    it('бросает ошибку, если payload не соответствует контракту ApiResponse', async () => {
        fetchMock.mockResolvedValue(
            createResponse({
                ok: true,
                status: 200,
                json: async () => ({ foo: 'bar' }),
            })
        )
        const fetchCollection = await getFetchCollection()

        await expect(fetchCollection('users')).rejects.toThrow(
            'Ресурс "users" вернул ответ в неверном формате.'
        )
    })

    it('бросает ошибку, если статус ответа ERROR', async () => {
        fetchMock.mockResolvedValue(
            createResponse({
                ok: true,
                status: 200,
                json: async () => ({ status: 'ERROR', data: [] }),
            })
        )
        const fetchCollection = await getFetchCollection()

        await expect(fetchCollection('users')).rejects.toThrow(
            'Ресурс "users" вернул ответ в неверном формате.'
        )
    })
})
