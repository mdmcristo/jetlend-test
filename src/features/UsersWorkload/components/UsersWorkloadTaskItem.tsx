import { formatEstimateHours } from '@/shared/formatters/estimate'
import type { UserProjectTask } from '@/types/domain'
import type { ReactElement } from 'react'
import styles from '../UsersWorkload.module.css'

interface UsersWorkloadTaskItemProps {
    task: UserProjectTask
}

export const UsersWorkloadTaskItem = ({ task }: UsersWorkloadTaskItemProps): ReactElement => (
    <li className={styles.taskItem}>
        <span className={styles.taskName}>{task.name}</span>
        <span className={styles.taskEstimate}>{formatEstimateHours(task.estimate)}</span>
    </li>
)