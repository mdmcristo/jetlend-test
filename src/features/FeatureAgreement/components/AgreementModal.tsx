import type { ReactElement } from 'react'
import { BaseModal } from './BaseModal'
import styles from '../FeatureAgreement.module.css'

interface AgreementModalProps {
    isClosing: boolean
    onClose: () => void
    onConfirm: () => void
    isConfirmDisabled: boolean
    confirmLabel: string
}

export const AgreementModal = ({
    isClosing,
    onClose,
    onConfirm,
    isConfirmDisabled,
    confirmLabel,
}: AgreementModalProps): ReactElement => {
    return (
        <BaseModal
            isClosing={isClosing}
            onClose={onClose}
            ariaLabel="Согласие с правилами"
            closeButtonAriaLabel="Закрыть окно согласия"
            title="Согласие с правилами"
            actions={
                <>
                    <button className={`${styles.button} ${styles.cancelButton}`} type="button" onClick={onClose}>
                        Отмена
                    </button>
                    <button
                        className={`${styles.button} ${styles.confirmButton}`}
                        type="button"
                        onClick={onConfirm}
                        disabled={isConfirmDisabled}
                    >
                        {confirmLabel}
                    </button>
                </>
            }
        >
            <p className={styles.description}>
                Для выполнения действия необходимо подтвердить согласие с правилами использования функциональности.
            </p>
        </BaseModal>
    )
}
