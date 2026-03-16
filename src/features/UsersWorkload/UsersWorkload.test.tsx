/** @jest-environment jsdom */

import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import type { UsersWorkloadDto } from '@/types/domain'

interface HookState {
    data: UsersWorkloadDto | null
    errorMessage: string | null
    isLoading: boolean
}

const useUsersWorkloadMock = jest.fn<() => HookState>()
const usersWorkloadViewRenderSpy = jest.fn<(props: HookState) => void>()

jest.mock('@/features/UsersWorkload/hooks/useUsersWorkload', () => ({
    useUsersWorkload: useUsersWorkloadMock,
}))

jest.mock('@/features/UsersWorkload/UsersWorkloadView', () => ({
    UsersWorkloadView: (props: HookState) => {
        usersWorkloadViewRenderSpy(props)
        return <div data-testid="users-workload-view" />
    },
}))

import { UsersWorkload } from '@/features/UsersWorkload/UsersWorkload'

describe('UsersWorkload', () => {
    beforeEach(() => {
        useUsersWorkloadMock.mockReset()
        usersWorkloadViewRenderSpy.mockReset()
    })

    it('получает состояние из хука и передает его во view (loading)', () => {
        const state: HookState = {
            data: null,
            errorMessage: null,
            isLoading: true,
        }
        useUsersWorkloadMock.mockReturnValue(state)

        render(<UsersWorkload />)

        expect(screen.getByTestId('users-workload-view')).toBeTruthy()
        expect(useUsersWorkloadMock).toHaveBeenCalledTimes(1)
        expect(usersWorkloadViewRenderSpy).toHaveBeenCalledWith(state)
    })

    it('передает во view загруженные данные и сообщение ошибки', () => {
        const data: UsersWorkloadDto = { users: [] }
        const state: HookState = {
            data,
            errorMessage: 'Ошибка',
            isLoading: false,
        }
        useUsersWorkloadMock.mockReturnValue(state)

        render(<UsersWorkload />)

        expect(useUsersWorkloadMock).toHaveBeenCalledTimes(1)
        expect(usersWorkloadViewRenderSpy).toHaveBeenCalledWith(state)
    })
})
