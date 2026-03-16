import { useCallback, useEffect, useRef, useState } from 'react'

interface UseAgreementCountdownResult {
    secondsLeft: number
    isLocked: boolean
    start: () => void
    stop: () => void
}

export const useAgreementCountdown = (lockSeconds: number): UseAgreementCountdownResult => {
    const [secondsLeft, setSecondsLeft] = useState(lockSeconds)
    const timerRef = useRef<number | null>(null)

    const stop = useCallback((): void => {
        if (timerRef.current !== null) {
            window.clearInterval(timerRef.current)
            timerRef.current = null
        }
    }, [])

    const start = useCallback((): void => {
        stop()
        setSecondsLeft(lockSeconds)

        timerRef.current = window.setInterval(() => {
            setSecondsLeft((previousSeconds) => {
                if (previousSeconds <= 1) {
                    stop()
                    return 0
                }

                return previousSeconds - 1
            })
        }, 1000)
    }, [lockSeconds, stop])

    useEffect(() => {
        return () => {
            stop()
        }
    }, [stop])

    return {
        secondsLeft,
        isLocked: secondsLeft > 0,
        start,
        stop,
    }
}
