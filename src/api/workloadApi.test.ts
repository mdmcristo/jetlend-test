import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import type { Project, Task, User } from '@/types/domain'
import type { WorkloadSource } from '@/api/workloadApi'

type FetchCollectionMock = (resource: string, signal?: AbortSignal) => Promise<unknown>

const fetchCollectionMock = jest.fn<FetchCollectionMock>()

jest.mock('@/api/http', () => ({
    fetchCollection: fetchCollectionMock,
}))

const getWorkloadApi = async () => await import('@/api/workloadApi')

describe('workloadApi', () => {
    beforeEach(() => {
        fetchCollectionMock.mockReset()
    })

    it('fetchUsers вызывает fetchCollection с ресурсом users и signal', async () => {
        const { fetchUsers } = await getWorkloadApi()
        const signal = new AbortController().signal
        const users: User[] = [{ id: 1, name: 'Ivan' }]

        fetchCollectionMock.mockResolvedValue(users)

        const result = await fetchUsers(signal)

        expect(result).toEqual(users)
        expect(fetchCollectionMock).toHaveBeenCalledTimes(1)
        expect(fetchCollectionMock).toHaveBeenCalledWith('users', signal)
    })

    it('fetchProjects вызывает fetchCollection с ресурсом projects и signal', async () => {
        const { fetchProjects } = await getWorkloadApi()
        const signal = new AbortController().signal
        const projects: Project[] = [{ id: 10, name: 'Alpha' }]

        fetchCollectionMock.mockResolvedValue(projects)

        const result = await fetchProjects(signal)

        expect(result).toEqual(projects)
        expect(fetchCollectionMock).toHaveBeenCalledTimes(1)
        expect(fetchCollectionMock).toHaveBeenCalledWith('projects', signal)
    })

    it('fetchTasks вызывает fetchCollection с ресурсом tasks и signal', async () => {
        const { fetchTasks } = await getWorkloadApi()
        const signal = new AbortController().signal
        const tasks: Task[] = [
            { id: 100, name: 'Task', estimate: 3, project_id: 10, responsible_id: 1 },
        ]

        fetchCollectionMock.mockResolvedValue(tasks)

        const result = await fetchTasks(signal)

        expect(result).toEqual(tasks)
        expect(fetchCollectionMock).toHaveBeenCalledTimes(1)
        expect(fetchCollectionMock).toHaveBeenCalledWith('tasks', signal)
    })

    it('fetchWorkloadSource загружает users/projects/tasks и возвращает объединенный объект', async () => {
        const { fetchWorkloadSource } = await getWorkloadApi()
        const signal = new AbortController().signal
        const users: User[] = [{ id: 1, name: 'Ivan' }]
        const projects: Project[] = [{ id: 10, name: 'Alpha' }]
        const tasks: Task[] = [{ id: 100, name: 'Task', estimate: 3, project_id: 10, responsible_id: 1 }]

        fetchCollectionMock
            .mockResolvedValueOnce(users)
            .mockResolvedValueOnce(projects)
            .mockResolvedValueOnce(tasks)

        const result = await fetchWorkloadSource(signal)

        const expectedSource: WorkloadSource = { users, projects, tasks }

        expect(result).toEqual(expectedSource)
        expect(fetchCollectionMock).toHaveBeenCalledTimes(3)
        expect(fetchCollectionMock).toHaveBeenNthCalledWith(1, 'users', signal)
        expect(fetchCollectionMock).toHaveBeenNthCalledWith(2, 'projects', signal)
        expect(fetchCollectionMock).toHaveBeenNthCalledWith(3, 'tasks', signal)
    })

    it('fetchWorkloadSource пробрасывает ошибку, если одна из загрузок завершилась неуспешно', async () => {
        const { fetchWorkloadSource } = await getWorkloadApi()
        const expectedError = new Error('boom')

        fetchCollectionMock.mockRejectedValue(expectedError)

        await expect(fetchWorkloadSource()).rejects.toThrow('boom')
    })
})
