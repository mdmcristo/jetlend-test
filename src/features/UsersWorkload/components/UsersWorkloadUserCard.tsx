import { formatEstimateHours } from '@/shared/formatters/estimate'
import type { UserWorkload } from '@/types/domain'
import type { ReactElement } from 'react'
import styles from '../UsersWorkload.module.css'
import { UsersWorkloadProjectCard } from './UsersWorkloadProjectCard'

interface UsersWorkloadUserCardProps {
    user: UserWorkload
}

export const UsersWorkloadUserCard = ({ user }: UsersWorkloadUserCardProps): ReactElement => (
    <li className={styles.userItem}>
        <header className={styles.userHeader}>
            <h3 className={styles.userName}>{user.name}</h3>
            <span className={styles.userEstimate}>
                Итого: {formatEstimateHours(user.total_estimate)}
            </span>
        </header>

        <div className={styles.projectsGrid}>
            {user.projects_estimates.map((project) => (
                <UsersWorkloadProjectCard key={project.project_id} project={project} />
            ))}
        </div>
    </li>
)
