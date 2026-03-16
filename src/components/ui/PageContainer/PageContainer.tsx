import type { ComponentPropsWithoutRef, ReactElement } from 'react'
import styles from './PageContainer.module.css'

type PageContainerProps = ComponentPropsWithoutRef<'main'>

export const PageContainer = ({
    children,
    ...props
}: PageContainerProps): ReactElement => {
    return (
        <main className={styles.container} {...props}>
            {children}
        </main>
    )
}
