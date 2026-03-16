/** @jest-environment jsdom */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals'
import { useModalVisibility } from '@/features/FeatureAgreement/hooks/useModalVisibility'

const CLOSE_ANIMATION_MS = 240

const advanceTime = (milliseconds: number): void => {
    act(() => {
        jest.advanceTimersByTime(milliseconds)
    })
}

describe('useModalVisibility', () => {
    beforeEach(() => {
        jest.useFakeTimers()
    })

    afterEach(() => {
        jest.runOnlyPendingTimers()
        jest.useRealTimers()
    })

    it('возвращает начальное закрытое состояние', () => {
        const { result } = renderHook(() => useModalVisibility())

        expect(result.current.isModalVisible).toBe(false)
        expect(result.current.isModalClosing).toBe(false)
    })

    it('открывает модалку через openModal', () => {
        const { result } = renderHook(() => useModalVisibility())

        act(() => {
            result.current.openModal()
        })

        expect(result.current.isModalVisible).toBe(true)
        expect(result.current.isModalClosing).toBe(false)
    })

    it('закрывает модалку с анимацией после closeModal', () => {
        const { result } = renderHook(() => useModalVisibility())

        act(() => {
            result.current.openModal()
        })
        act(() => {
            result.current.closeModal()
        })

        expect(result.current.isModalVisible).toBe(true)
        expect(result.current.isModalClosing).toBe(true)

        advanceTime(CLOSE_ANIMATION_MS)
        expect(result.current.isModalVisible).toBe(false)
        expect(result.current.isModalClosing).toBe(false)
    })

    it('игнорирует closeModal, если модалка уже закрыта', () => {
        const { result } = renderHook(() => useModalVisibility())

        act(() => {
            result.current.closeModal()
        })

        expect(result.current.isModalVisible).toBe(false)
        expect(result.current.isModalClosing).toBe(false)
    })

    it('при reopen во время закрытия отменяет отложенное скрытие', () => {
        const { result } = renderHook(() => useModalVisibility())

        act(() => {
            result.current.openModal()
        })
        act(() => {
            result.current.closeModal()
        })
        expect(result.current.isModalClosing).toBe(true)

        act(() => {
            result.current.openModal()
        })
        expect(result.current.isModalVisible).toBe(true)
        expect(result.current.isModalClosing).toBe(false)

        advanceTime(CLOSE_ANIMATION_MS + 50)
        expect(result.current.isModalVisible).toBe(true)
        expect(result.current.isModalClosing).toBe(false)
    })

    it('игнорирует повторный closeModal во время закрытия', () => {
        const { result } = renderHook(() => useModalVisibility())

        act(() => {
            result.current.openModal()
        })
        act(() => {
            result.current.closeModal()
        })
        expect(result.current.isModalVisible).toBe(true)
        expect(result.current.isModalClosing).toBe(true)

        act(() => {
            result.current.closeModal()
        })
        expect(result.current.isModalVisible).toBe(true)
        expect(result.current.isModalClosing).toBe(true)

        advanceTime(CLOSE_ANIMATION_MS)
        expect(result.current.isModalVisible).toBe(false)
        expect(result.current.isModalClosing).toBe(false)
    })
})
