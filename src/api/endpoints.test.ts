import { describe, expect, it, jest } from '@jest/globals'

let apiBaseUrl = ''

jest.mock('@/api/config', () => ({
    get API_BASE_URL() {
        return apiBaseUrl
    },
}))

const getResolveResourceUrl = async (baseUrl: string) => {
    apiBaseUrl = baseUrl
    jest.resetModules()

    return (await import('@/api/endpoints')).resolveResourceUrl
}

describe('resolveResourceUrl', () => {
    it('возвращает локальный json путь при пустом API_BASE_URL', async () => {
        const resolveResourceUrl = await getResolveResourceUrl('')

        expect(resolveResourceUrl('users')).toBe('/users.json')
        expect(resolveResourceUrl('projects')).toBe('/projects.json')
        expect(resolveResourceUrl('tasks')).toBe('/tasks.json')
    })

    it('нормализует base URL с завершающим слешем', async () => {
        const resolveResourceUrl = await getResolveResourceUrl('https://api.example.com/v1/')

        expect(resolveResourceUrl('users')).toBe('https://api.example.com/v1/users.json')
    })

    it('собирает URL без двойного слеша, если base URL без завершающего слеша', async () => {
        const resolveResourceUrl = await getResolveResourceUrl('https://api.example.com/v1')

        expect(resolveResourceUrl('tasks')).toBe('https://api.example.com/v1/tasks.json')
    })
})
