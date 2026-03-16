import { formatEstimateHours } from '@/shared/formatters/estimate'
import type { UserProjectEstimate } from '@/types/domain'
import type { ReactElement } from 'react'
import styles from '../UsersWorkload.module.css'
import { UsersWorkloadTaskItem } from './UsersWorkloadTaskItem'

interface UsersWorkloadProjectCardProps {
    project: UserProjectEstimate
}

export const UsersWorkloadProjectCard = ({ project }: UsersWorkloadProjectCardProps): ReactElement => (
    <article className={styles.projectCard}>
        <header className={styles.projectHeader}>
            <h4 className={styles.projectName}>{project.project_name}</h4>
            <span className={styles.projectEstimate}>{formatEstimateHours(project.total_estimate)}</span>
        </header>
        <ul className={styles.taskList}>
            {project.tasks.map((task) => (
                <UsersWorkloadTaskItem key={task.id} task={task} />
            ))}
        </ul>
    </article>
)


