import type { ReactElement } from 'react'
import styles from './Spinner.module.css'

interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg'
}

const sizeClassByValue: Record<NonNullable<SpinnerProps['size']>, string> = {
    sm: styles.sm,
    md: styles.md,
    lg: styles.lg,
}

export const Spinner = ({ size = 'md' }: SpinnerProps): ReactElement => (
    <span className={`${styles.spinner} ${sizeClassByValue[size]}`} aria-label="Загрузка" role="status" />
)
