import type { ReactElement } from 'react'
import { Spinner } from '@/components/ui/Spinner/Spinner'
import type { UsersWorkloadDto } from '@/types/domain'
import { UsersWorkloadUserCard } from './components/UsersWorkloadUserCard'
import styles from './UsersWorkload.module.css'

interface UsersWorkloadViewProps {
    data: UsersWorkloadDto | null
    errorMessage: string | null
    isLoading: boolean
}

export const UsersWorkloadView = ({ data, errorMessage, isLoading }: UsersWorkloadViewProps): ReactElement => {
    if (isLoading) {
        return (
            <div className={styles.loadingState}>
                <Spinner size="md" />
                <p className={styles.stateText}>Загрузка агрегированных данных...</p>
            </div>
        )
    }

    if (errorMessage) {
        return <p className={styles.errorText}>{errorMessage}</p>
    }

    if (!data || data.users.length === 0) {
        return <p className={styles.stateText}>Нет данных по задачам пользователей.</p>
    }

    return (
        <section>
            <h2 className={styles.title}>Нагрузка пользователей</h2>
            <ul className={styles.userList}>
                {data.users.map((user) => (
                    <UsersWorkloadUserCard key={user.user_id} user={user} />
                ))}
            </ul>
        </section>
    )
}
