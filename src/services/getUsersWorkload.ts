import { fetchWorkloadSource } from '@/api/workloadApi'
import { aggregateUsersTasks } from '@/lib/aggregateUsersTasks'
import type { WorkloadSource } from '@/api/workloadApi'
import type { UsersWorkloadDto } from '@/types/domain'

const toErrorMessage = (error: unknown): string =>
    error instanceof Error ? error.message : 'Неизвестная ошибка'

const loadWorkloadSource = async (signal?: AbortSignal): Promise<WorkloadSource> => {
    try {
        return await fetchWorkloadSource(signal)
    } catch (error) {
        throw new Error(`Ошибка загрузки данных для агрегации: ${toErrorMessage(error)}.`, { cause: error })
    }
}

const aggregateWorkloadSource = (source: WorkloadSource): UsersWorkloadDto => {
    try {
        return aggregateUsersTasks(source.users, source.projects, source.tasks)
    } catch (error) {
        throw new Error(`Не удалось агрегировать данные пользователей и задач: ${toErrorMessage(error)}.`, {
            cause: error,
        })
    }
}

export const getUsersWorkload = async (signal?: AbortSignal): Promise<UsersWorkloadDto> => {
    const source = await loadWorkloadSource(signal)

    return aggregateWorkloadSource(source)
}
