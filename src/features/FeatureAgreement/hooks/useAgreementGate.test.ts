/** @jest-environment jsdom */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals'
import { useAgreementGate } from '@/features/FeatureAgreement/hooks/useAgreementGate'

const AGREEMENT_LOCK_MS = 5000
const MODAL_CLOSE_ANIMATION_MS = 240

const advanceTime = (milliseconds: number): void => {
    act(() => {
        jest.advanceTimersByTime(milliseconds)
    })
}

describe('useAgreementGate', () => {
    beforeEach(() => {
        jest.useFakeTimers()
    })

    afterEach(() => {
        jest.runOnlyPendingTimers()
        jest.useRealTimers()
    })

    it('до подтверждения открывает модалку и блокирует confirm', () => {
        const onAction = jest.fn<() => void>()
        const { result } = renderHook(() => useAgreementGate({ onAction }))

        act(() => {
            result.current.handleTriggerAction()
        })

        expect(result.current.isModalVisible).toBe(true)
        expect(result.current.isConfirmDisabled).toBe(true)
        expect(result.current.confirmLabel).toBe('Подтвердить (5)')
        expect(onAction).not.toHaveBeenCalled()
    })

    it('не подтверждает действие, пока таймер заблокирован', () => {
        const onAction = jest.fn<() => void>()
        const { result } = renderHook(() => useAgreementGate({ onAction }))

        act(() => {
            result.current.handleTriggerAction()
            result.current.handleConfirm()
        })

        expect(onAction).not.toHaveBeenCalled()
        expect(result.current.isModalVisible).toBe(true)
        expect(result.current.isConfirmDisabled).toBe(true)
    })

    it('после окончания таймера подтверждает действие и закрывает модалку', () => {
        const onAction = jest.fn<() => void>()
        const { result } = renderHook(() => useAgreementGate({ onAction }))

        act(() => {
            result.current.handleTriggerAction()
        })
        advanceTime(AGREEMENT_LOCK_MS)

        act(() => {
            result.current.handleConfirm()
        })

        expect(onAction).toHaveBeenCalledTimes(1)
        expect(result.current.isModalClosing).toBe(true)

        advanceTime(MODAL_CLOSE_ANIMATION_MS)
        expect(result.current.isModalVisible).toBe(false)
        expect(result.current.isModalClosing).toBe(false)
    })

    it('после первого подтверждения выполняет действие сразу без открытия модалки', () => {
        const onAction = jest.fn<() => void>()
        const { result } = renderHook(() => useAgreementGate({ onAction }))

        act(() => {
            result.current.handleTriggerAction()
        })
        advanceTime(AGREEMENT_LOCK_MS)
        act(() => {
            result.current.handleConfirm()
        })
        advanceTime(MODAL_CLOSE_ANIMATION_MS)

        act(() => {
            result.current.handleTriggerAction()
        })

        expect(onAction).toHaveBeenCalledTimes(2)
        expect(result.current.isModalVisible).toBe(false)
    })

    it('сбрасывает countdown при повторном открытии после закрытия', () => {
        const onAction = jest.fn<() => void>()
        const { result } = renderHook(() => useAgreementGate({ onAction }))

        act(() => {
            result.current.handleTriggerAction()
        })
        advanceTime(2000)
        expect(result.current.confirmLabel).toBe('Подтвердить (3)')

        act(() => {
            result.current.handleCloseModal()
        })
        advanceTime(MODAL_CLOSE_ANIMATION_MS)
        expect(result.current.isModalVisible).toBe(false)

        act(() => {
            result.current.handleTriggerAction()
        })
        expect(result.current.confirmLabel).toBe('Подтвердить (5)')
        expect(result.current.isConfirmDisabled).toBe(true)
    })

    it('останавливает countdown после закрытия модалки', () => {
        const onAction = jest.fn<() => void>()
        const { result } = renderHook(() => useAgreementGate({ onAction }))

        act(() => {
            result.current.handleTriggerAction()
        })
        advanceTime(2000)
        expect(result.current.confirmLabel).toBe('Подтвердить (3)')

        act(() => {
            result.current.handleCloseModal()
        })
        advanceTime(MODAL_CLOSE_ANIMATION_MS)
        expect(result.current.isModalVisible).toBe(false)

        advanceTime(5000)
        expect(result.current.confirmLabel).toBe('Подтвердить (3)')
        expect(result.current.isConfirmDisabled).toBe(true)
        expect(onAction).not.toHaveBeenCalled()
    })

    it('не вызывает onAction повторно при двойном confirm после разблокировки', () => {
        const onAction = jest.fn<() => void>()
        const { result } = renderHook(() => useAgreementGate({ onAction }))

        act(() => {
            result.current.handleTriggerAction()
        })
        advanceTime(AGREEMENT_LOCK_MS)

        act(() => {
            result.current.handleConfirm()
            result.current.handleConfirm()
        })

        expect(onAction).toHaveBeenCalledTimes(1)
    })
})
