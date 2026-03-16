import { isFiniteNonNegativeNumber, isNonEmptyString, isPositiveInteger } from '@/shared/validators/validators'
import type { Project, Task, User } from '@/types/domain'

export const isValidUser = (user: User): boolean =>
    isPositiveInteger(user.id) && isNonEmptyString(user.name)

export const isValidProject = (project: Project): boolean =>
    isPositiveInteger(project.id) && isNonEmptyString(project.name)

export const isValidTask = (task: Task): boolean => {
    const hasValidResponsible =
        task.responsible_id === null || isPositiveInteger(task.responsible_id)

    return (
        isPositiveInteger(task.id) &&
        isNonEmptyString(task.name) &&
        isFiniteNonNegativeNumber(task.estimate) &&
        isPositiveInteger(task.project_id) &&
        hasValidResponsible
    )
}
