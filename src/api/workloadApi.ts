import { fetchCollection } from '@/api/http'
import type { Project, Task, User } from '@/types/domain'

export const fetchUsers = async (signal?: AbortSignal): Promise<User[]> =>
    fetchCollection<User>('users', signal)

export const fetchProjects = async (signal?: AbortSignal): Promise<Project[]> =>
    fetchCollection<Project>('projects', signal)

export const fetchTasks = async (signal?: AbortSignal): Promise<Task[]> =>
    fetchCollection<Task>('tasks', signal)

export interface WorkloadSource {
    users: User[]
    projects: Project[]
    tasks: Task[]
}

export const fetchWorkloadSource = async (signal?: AbortSignal): Promise<WorkloadSource> => {
    const [users, projects, tasks] = await Promise.all([
        fetchUsers(signal),
        fetchProjects(signal),
        fetchTasks(signal),
    ])

    return { users, projects, tasks }
}
