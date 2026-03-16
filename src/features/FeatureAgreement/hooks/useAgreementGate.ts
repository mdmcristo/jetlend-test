import { useEffect, useRef, useState } from 'react'
import { useAgreementCountdown } from './useAgreementCountdown'
import { useModalVisibility } from './useModalVisibility'

const AGREEMENT_LOCK_SECONDS = 5

interface UseAgreementGateOptions {
    onAction: () => void
}

interface UseAgreementGateResult {
    isModalVisible: boolean
    isModalClosing: boolean
    confirmLabel: string
    isConfirmDisabled: boolean
    handleTriggerAction: () => void
    handleCloseModal: () => void
    handleConfirm: () => void
}

export const useAgreementGate = ({ onAction }: UseAgreementGateOptions): UseAgreementGateResult => {
    const { isModalVisible, isModalClosing, openModal, closeModal } = useModalVisibility()
    const [isAgreementAccepted, setIsAgreementAccepted] = useState(false)
    const isConfirmInFlightRef = useRef(false)
    const { secondsLeft, isLocked, start, stop } = useAgreementCountdown(AGREEMENT_LOCK_SECONDS)

    useEffect(() => {
        if (!isModalVisible || isModalClosing) {
            stop()
        }
    }, [isModalClosing, isModalVisible, stop])

    const handleTriggerAction = (): void => {
        if (isAgreementAccepted) {
            onAction()
            return
        }

        start()
        openModal()
    }

    const handleCloseModal = (): void => {
        closeModal()
    }

    const handleConfirm = (): void => {
        if (isLocked || isAgreementAccepted || isConfirmInFlightRef.current) {
            return
        }

        isConfirmInFlightRef.current = true
        setIsAgreementAccepted(true)
        closeModal()
        onAction()
    }

    return {
        isModalVisible,
        isModalClosing,
        confirmLabel: isLocked ? `Подтвердить (${secondsLeft})` : 'Подтвердить',
        isConfirmDisabled: isLocked,
        handleTriggerAction,
        handleCloseModal,
        handleConfirm,
    }
}
