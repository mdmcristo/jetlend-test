import { isValidProject, isValidTask, isValidUser } from '@/lib/validation/domainValidators'
import type {
    Project,
    Task,
    User,
    UserProjectEstimate,
    UserProjectTask,
    UserWorkload,
    UsersWorkloadDto,
} from '@/types/domain'

interface AggregatedProjectBucket {
    project_id: number
    project_name: string
    tasks: UserProjectTask[]
    total_estimate: number
}

interface AggregatedUserBucket {
    user_id: number
    name: string
    projects: Map<number, AggregatedProjectBucket>
}

const sanitizeUsers = (users: User[]): User[] => users.filter(isValidUser)
const sanitizeProjects = (projects: Project[]): Project[] => projects.filter(isValidProject)
const sanitizeTasks = (tasks: Task[]): Task[] => tasks.filter(isValidTask)

const toUserMap = (users: User[]): Map<number, User> => new Map(users.map((user) => [user.id, user]))
const toProjectMap = (projects: Project[]): Map<number, Project> => new Map(projects.map((project) => [project.id, project]))

const getOrCreateUserBucket = (
    accumulator: Map<number, AggregatedUserBucket>,
    user: User
): AggregatedUserBucket => {
    const existingBucket = accumulator.get(user.id)
    if (existingBucket) {
        return existingBucket
    }

    const newBucket: AggregatedUserBucket = {
        user_id: user.id,
        name: user.name,
        projects: new Map<number, AggregatedProjectBucket>(),
    }
    accumulator.set(user.id, newBucket)
    return newBucket
}

const getOrCreateProjectBucket = (
    userBucket: AggregatedUserBucket,
    project: Project
): AggregatedProjectBucket => {
    const existingBucket = userBucket.projects.get(project.id)
    if (existingBucket) {
        return existingBucket
    }

    const newBucket: AggregatedProjectBucket = {
        project_id: project.id,
        project_name: project.name,
        tasks: [],
        total_estimate: 0,
    }
    userBucket.projects.set(project.id, newBucket)
    return newBucket
}

const aggregateByUserAndProject = (
    usersById: Map<number, User>,
    projectsById: Map<number, Project>,
    tasks: Task[]
): Map<number, AggregatedUserBucket> => {
    const accumulator = new Map<number, AggregatedUserBucket>()

    for (const task of tasks) {
        if (task.responsible_id === null) {
            continue
        }

        const user = usersById.get(task.responsible_id)
        const project = projectsById.get(task.project_id)

        if (!user || !project) {
            continue
        }

        const userBucket = getOrCreateUserBucket(accumulator, user)
        const projectBucket = getOrCreateProjectBucket(userBucket, project)

        projectBucket.tasks.push({
            id: task.id,
            name: task.name,
            estimate: task.estimate,
        })
        projectBucket.total_estimate += task.estimate
    }

    return accumulator
}

const finalizeProjects = (projects: Map<number, AggregatedProjectBucket>): UserProjectEstimate[] =>
    Array.from(projects.values())
        .map((projectBucket) => {
            return {
                project_id: projectBucket.project_id,
                project_name: projectBucket.project_name,
                tasks: projectBucket.tasks,
                total_estimate: projectBucket.total_estimate,
            }
        })

const finalizeWorkload = (users: Map<number, AggregatedUserBucket>): UserWorkload[] =>
    Array.from(users.values())
        .map((userBucket) => {
            const projects_estimates = finalizeProjects(userBucket.projects)
            const total_estimate = projects_estimates.reduce(
                (sum, projectBucket) => sum + projectBucket.total_estimate,
                0
            )

            return {
                user_id: userBucket.user_id,
                name: userBucket.name,
                total_estimate,
                projects_estimates,
            }
        })

export const aggregateUsersTasks = (
    users: User[],
    projects: Project[],
    tasks: Task[]
): UsersWorkloadDto => {
    const sanitizedUsers = sanitizeUsers(users)
    const sanitizedProjects = sanitizeProjects(projects)
    const sanitizedTasks = sanitizeTasks(tasks)

    const usersById = toUserMap(sanitizedUsers)
    const projectsById = toProjectMap(sanitizedProjects)
    const aggregated = aggregateByUserAndProject(usersById, projectsById, sanitizedTasks)

    return { users: finalizeWorkload(aggregated) }
}
