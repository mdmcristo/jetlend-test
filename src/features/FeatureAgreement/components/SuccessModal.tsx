import type { ReactElement } from 'react'
import { BaseModal } from './BaseModal'
import styles from '../FeatureAgreement.module.css'

interface SuccessModalProps {
    isClosing: boolean
    onClose: () => void
}

export const SuccessModal = ({ isClosing, onClose }: SuccessModalProps): ReactElement => {
    return (
        <BaseModal
            isClosing={isClosing}
            onClose={onClose}
            ariaLabel="Действие выполнено"
            closeButtonAriaLabel="Закрыть окно результата"
            title="Готово"
            variant="success"
            actions={
                <button className={`${styles.button} ${styles.successButton}`} type="button" onClick={onClose}>
                    Понятно
                </button>
            }
        >
            <p className={`${styles.description} ${styles.successDescription}`}>Действие успешно выполнено.</p>
        </BaseModal>
    )
}
