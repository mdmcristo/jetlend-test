/** @jest-environment jsdom */

import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import type { UsersWorkloadDto } from '@/types/domain'

type GetUsersWorkloadMock = (signal?: AbortSignal) => Promise<UsersWorkloadDto>

const getUsersWorkloadMock = jest.fn<GetUsersWorkloadMock>()

jest.mock('@/services/getUsersWorkload', () => ({
    getUsersWorkload: getUsersWorkloadMock,
}))

const getHook = async () => (await import('@/features/UsersWorkload/hooks/useUsersWorkload')).useUsersWorkload

const aggregatedDataFixture: UsersWorkloadDto = {
    users: [
        {
            user_id: 1,
            name: 'Ivan',
            total_estimate: 5,
            projects_estimates: [
                {
                    project_id: 10,
                    project_name: 'Alpha',
                    total_estimate: 5,
                    tasks: [
                        { id: 100, name: 'Task A', estimate: 3 },
                        { id: 101, name: 'Task B', estimate: 2 },
                    ],
                },
            ],
        },
    ],
}

describe('useUsersWorkload', () => {
    beforeEach(() => {
        getUsersWorkloadMock.mockReset()
    })

    it('возвращает начальное состояние загрузки', async () => {
        getUsersWorkloadMock.mockImplementation(
            () => new Promise<UsersWorkloadDto>(() => undefined)
        )
        const useUsersWorkload = await getHook()

        const { result } = renderHook(() => useUsersWorkload())

        expect(result.current.isLoading).toBe(true)
        expect(result.current.data).toBeNull()
        expect(result.current.errorMessage).toBeNull()
        expect(getUsersWorkloadMock).toHaveBeenCalledWith(expect.any(AbortSignal))
    })

    it('заполняет data и завершает загрузку при успешном ответе', async () => {
        getUsersWorkloadMock.mockResolvedValue(aggregatedDataFixture)
        const useUsersWorkload = await getHook()

        const { result } = renderHook(() => useUsersWorkload())

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false)
        })

        expect(result.current.data).toEqual(aggregatedDataFixture)
        expect(result.current.errorMessage).toBeNull()
    })

    it('заполняет errorMessage при ошибке Error', async () => {
        getUsersWorkloadMock.mockRejectedValue(new Error('service failed'))
        const useUsersWorkload = await getHook()

        const { result } = renderHook(() => useUsersWorkload())

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false)
        })

        expect(result.current.data).toBeNull()
        expect(result.current.errorMessage).toBe('service failed')
    })

    it('использует дефолтное сообщение при не-Error ошибке', async () => {
        getUsersWorkloadMock.mockRejectedValue('boom')
        const useUsersWorkload = await getHook()

        const { result } = renderHook(() => useUsersWorkload())

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false)
        })

        expect(result.current.data).toBeNull()
        expect(result.current.errorMessage).toBe('Не удалось загрузить агрегированные данные.')
    })

    it('отменяет запрос при unmount', async () => {
        let capturedSignal: AbortSignal | undefined
        getUsersWorkloadMock.mockImplementation(
            (signal?: AbortSignal) =>
                new Promise<UsersWorkloadDto>((_, reject) => {
                    capturedSignal = signal
                    signal?.addEventListener('abort', () => {
                        reject(new Error('aborted'))
                    })
                })
        )
        const useUsersWorkload = await getHook()

        const { unmount } = renderHook(() => useUsersWorkload())
        unmount()

        expect(capturedSignal).toBeDefined()
        expect(capturedSignal?.aborted).toBe(true)
    })
})
