export interface ApiResponse<T> {
    status: 'OK' | 'ERROR'
    data: T
}

export interface User {
    id: number
    name: string
}

export interface Project {
    id: number
    name: string
}

export interface Task {
    id: number
    name: string
    estimate: number
    project_id: number
    responsible_id: number | null
}

export interface UserProjectTask {
    id: number
    name: string
    estimate: number
}

export interface UserProjectEstimate {
    project_id: number
    project_name: string
    tasks: UserProjectTask[]
    total_estimate: number
}

export interface UserWorkload {
    user_id: number
    name: string
    total_estimate: number
    projects_estimates: UserProjectEstimate[]
}

export interface UsersWorkloadDto {
    users: UserWorkload[]
}
