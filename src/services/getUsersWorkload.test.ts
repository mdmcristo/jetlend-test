import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import type { Project, Task, User, UsersWorkloadDto } from '@/types/domain'
import type { WorkloadSource } from '@/api/workloadApi'

type FetchWorkloadSourceMock = (signal?: AbortSignal) => Promise<WorkloadSource>

type AggregateUsersTasksMock = (
    users: User[],
    projects: Project[],
    tasks: Task[]
) => UsersWorkloadDto

const fetchWorkloadSourceMock = jest.fn<FetchWorkloadSourceMock>()
const aggregateUsersTasksMock = jest.fn<AggregateUsersTasksMock>()

jest.mock('@/api/workloadApi', () => ({
    fetchWorkloadSource: fetchWorkloadSourceMock,
}))

jest.mock('@/lib/aggregateUsersTasks', () => ({
    aggregateUsersTasks: aggregateUsersTasksMock,
}))

const getService = async () => (await import('@/services/getUsersWorkload')).getUsersWorkload

describe('getUsersWorkload', () => {
    beforeEach(() => {
        fetchWorkloadSourceMock.mockReset()
        aggregateUsersTasksMock.mockReset()
    })

    it('возвращает агрегированные данные', async () => {
        const getUsersWorkload = await getService()
        const signal = new AbortController().signal
        const source: WorkloadSource = {
            users: [{ id: 1, name: 'Ivan' }],
            projects: [{ id: 10, name: 'Alpha' }],
            tasks: [{ id: 100, name: 'Task', estimate: 3, project_id: 10, responsible_id: 1 }],
        }
        const aggregated: UsersWorkloadDto = {
            users: [
                {
                    user_id: 1,
                    name: 'Ivan',
                    total_estimate: 3,
                    projects_estimates: [
                        {
                            project_id: 10,
                            project_name: 'Alpha',
                            total_estimate: 3,
                            tasks: [{ id: 100, name: 'Task', estimate: 3 }],
                        },
                    ],
                },
            ],
        }

        fetchWorkloadSourceMock.mockResolvedValue(source)
        aggregateUsersTasksMock.mockReturnValue(aggregated)

        const result = await getUsersWorkload(signal)

        expect(result).toEqual(aggregated)
        expect(fetchWorkloadSourceMock).toHaveBeenCalledTimes(1)
        expect(fetchWorkloadSourceMock).toHaveBeenCalledWith(signal)
        expect(aggregateUsersTasksMock).toHaveBeenCalledTimes(1)
        expect(aggregateUsersTasksMock).toHaveBeenCalledWith(source.users, source.projects, source.tasks)
    })

    it('бросает ошибку загрузки с корректным сообщением', async () => {
        const getUsersWorkload = await getService()

        fetchWorkloadSourceMock.mockRejectedValue(new Error('network fail'))

        await expect(getUsersWorkload()).rejects.toThrow(
            'Ошибка загрузки данных для агрегации: network fail.'
        )
        expect(aggregateUsersTasksMock).not.toHaveBeenCalled()
    })

    it('бросает ошибку агрегации с корректным сообщением', async () => {
        const getUsersWorkload = await getService()
        const source: WorkloadSource = {
            users: [{ id: 1, name: 'Ivan' }],
            projects: [{ id: 10, name: 'Alpha' }],
            tasks: [{ id: 100, name: 'Task', estimate: 3, project_id: 10, responsible_id: 1 }],
        }

        fetchWorkloadSourceMock.mockResolvedValue(source)
        aggregateUsersTasksMock.mockImplementation(() => {
            throw new Error('aggregation fail')
        })

        await expect(getUsersWorkload()).rejects.toThrow(
            'Не удалось агрегировать данные пользователей и задач: aggregation fail.'
        )
    })
})
