import type { MouseEvent, ReactElement, ReactNode } from 'react'
import { ModalPortal } from '@/components/ui/ModalPortal/ModalPortal'
import styles from '../FeatureAgreement.module.css'

interface BaseModalProps {
    isClosing: boolean
    onClose: () => void
    ariaLabel: string
    closeButtonAriaLabel: string
    title: string
    variant?: 'default' | 'success'
    children?: ReactNode
    actions: ReactNode
}

export const BaseModal = ({
    isClosing,
    onClose,
    ariaLabel,
    closeButtonAriaLabel,
    title,
    variant = 'default',
    children,
    actions,
}: BaseModalProps): ReactElement => {
    const handleOverlayClick = (event: MouseEvent<HTMLDivElement>): void => {
        if (event.target === event.currentTarget) {
            onClose()
        }
    }

    return (
        <ModalPortal>
            <div className={`${styles.overlay} ${isClosing ? styles.overlayClosing : ''}`} onClick={handleOverlayClick}>
                <div
                    className={`${styles.modal} ${isClosing ? styles.modalClosing : ''}`}
                    role="dialog"
                    aria-modal="true"
                    aria-label={ariaLabel}
                >
                    <button className={styles.iconButton} type="button" aria-label={closeButtonAriaLabel} onClick={onClose}>
                        ×
                    </button>

                    <h2 className={`${styles.title} ${variant === 'success' ? styles.successTitle : ''}`}>{title}</h2>
                    <div className={variant === 'success' ? styles.successBody : ''}>{children}</div>

                    <div className={styles.actions}>{actions}</div>
                </div>
            </div>
        </ModalPortal>
    )
}
