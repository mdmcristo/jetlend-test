import { useEffect, useRef, useState } from 'react'

const MODAL_CLOSE_ANIMATION_MS = 240

interface UseModalVisibilityResult {
    isModalVisible: boolean
    isModalClosing: boolean
    openModal: () => void
    closeModal: () => void
}

export const useModalVisibility = (): UseModalVisibilityResult => {
    const [isModalVisible, setIsModalVisible] = useState(false)
    const [isModalClosing, setIsModalClosing] = useState(false)
    const closeTimerRef = useRef<number | null>(null)

    useEffect(() => {
        return () => {
            if (closeTimerRef.current !== null) {
                window.clearTimeout(closeTimerRef.current)
            }
        }
    }, [])

    const openModal = (): void => {
        if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current)
            closeTimerRef.current = null
        }

        setIsModalClosing(false)
        setIsModalVisible(true)
    }

    const closeModal = (): void => {
        if (!isModalVisible || isModalClosing) {
            return
        }

        setIsModalClosing(true)
        closeTimerRef.current = window.setTimeout(() => {
            setIsModalVisible(false)
            setIsModalClosing(false)
            closeTimerRef.current = null
        }, MODAL_CLOSE_ANIMATION_MS)
    }

    return {
        isModalVisible,
        isModalClosing,
        openModal,
        closeModal,
    }
}
