/** @jest-environment jsdom */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals'
import { useAgreementCountdown } from '@/features/FeatureAgreement/hooks/useAgreementCountdown'

const LOCK_SECONDS = 5

const advanceTime = (milliseconds: number): void => {
    act(() => {
        jest.advanceTimersByTime(milliseconds)
    })
}

describe('useAgreementCountdown', () => {
    beforeEach(() => {
        jest.useFakeTimers()
    })

    afterEach(() => {
        jest.runOnlyPendingTimers()
        jest.useRealTimers()
    })

    it('возвращает начальное заблокированное состояние', () => {
        const { result } = renderHook(() => useAgreementCountdown(LOCK_SECONDS))

        expect(result.current.secondsLeft).toBe(LOCK_SECONDS)
        expect(result.current.isLocked).toBe(true)
    })

    it('декрементирует таймер до 0 и снимает блокировку', () => {
        const { result } = renderHook(() => useAgreementCountdown(LOCK_SECONDS))

        act(() => {
            result.current.start()
        })

        advanceTime(1000)
        expect(result.current.secondsLeft).toBe(4)
        expect(result.current.isLocked).toBe(true)

        advanceTime(4000)
        expect(result.current.secondsLeft).toBe(0)
        expect(result.current.isLocked).toBe(false)
    })

    it('останавливает отсчет после stop', () => {
        const { result } = renderHook(() => useAgreementCountdown(LOCK_SECONDS))

        act(() => {
            result.current.start()
        })
        advanceTime(2000)
        expect(result.current.secondsLeft).toBe(3)

        act(() => {
            result.current.stop()
        })
        advanceTime(3000)

        expect(result.current.secondsLeft).toBe(3)
        expect(result.current.isLocked).toBe(true)
    })

    it('перезапуск start сбрасывает таймер к lockSeconds', () => {
        const { result } = renderHook(() => useAgreementCountdown(LOCK_SECONDS))

        act(() => {
            result.current.start()
        })
        advanceTime(2000)
        expect(result.current.secondsLeft).toBe(3)

        act(() => {
            result.current.start()
        })
        expect(result.current.secondsLeft).toBe(5)

        advanceTime(1000)
        expect(result.current.secondsLeft).toBe(4)
    })
})
