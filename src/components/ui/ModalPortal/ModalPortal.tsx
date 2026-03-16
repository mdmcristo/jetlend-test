import type { ReactElement, ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface ModalPortalProps {
    children: ReactNode
}

export const ModalPortal = ({ children }: ModalPortalProps): ReactElement | null => {
    if (typeof document === 'undefined') {
        return null
    }

    const modalRoot = document.getElementById('modal-root') ?? document.body

    return createPortal(children, modalRoot)
}
