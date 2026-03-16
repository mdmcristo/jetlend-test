import { useCallback, type ReactElement } from 'react'
import { useAgreementGate } from '@/features/FeatureAgreement/hooks/useAgreementGate'
import { AgreementModal } from './components/AgreementModal'
import { SuccessModal } from './components/SuccessModal'
import { useModalVisibility } from './hooks/useModalVisibility'
import styles from './FeatureAgreement.module.css'

export const FeatureAgreement = (): ReactElement => {
    const {
        isModalVisible: isSuccessModalVisible,
        isModalClosing: isSuccessModalClosing,
        openModal: openSuccessModal,
        closeModal: closeSuccessModal,
    } = useModalVisibility()

    const handleAction = useCallback((): void => {
        openSuccessModal()
    }, [openSuccessModal])

    const {
        isModalVisible,
        isModalClosing,
        confirmLabel,
        isConfirmDisabled,
        handleTriggerAction,
        handleCloseModal,
        handleConfirm,
    } = useAgreementGate({ onAction: handleAction })

    return (
        <section>
            <button className={styles.triggerButton} type="button" onClick={handleTriggerAction}>
                Выполнить действие
            </button>

            {isModalVisible && (
                <AgreementModal
                    isClosing={isModalClosing}
                    onClose={handleCloseModal}
                    onConfirm={handleConfirm}
                    isConfirmDisabled={isConfirmDisabled}
                    confirmLabel={confirmLabel}
                />
            )}

            {isSuccessModalVisible && <SuccessModal isClosing={isSuccessModalClosing} onClose={closeSuccessModal} />}
        </section>
    )
}
