import { aggregateUsersTasks } from '@/lib/aggregateUsersTasks'
import type { Project, Task, User, UserWorkload } from '@/types/domain'
import { describe, expect, it } from '@jest/globals'

const getUserWorkload = (users: UserWorkload[], userId: number): UserWorkload | undefined =>
    users.find((user) => user.user_id === userId)

describe('aggregateUsersTasks', () => {
    it('корректно группирует задачи по проектам и суммирует оценки', () => {
        const users: User[] = [
            { id: 1, name: 'Ivan' },
            { id: 2, name: 'Anna' },
        ]
        const projects: Project[] = [
            { id: 10, name: 'Alpha' },
            { id: 20, name: 'Beta' },
        ]
        const tasks: Task[] = [
            { id: 1, name: 'A', estimate: 3, project_id: 10, responsible_id: 1 },
            { id: 2, name: 'B', estimate: 5, project_id: 10, responsible_id: 1 },
            { id: 3, name: 'C', estimate: 2, project_id: 20, responsible_id: 1 },
            { id: 4, name: 'D', estimate: 4, project_id: 20, responsible_id: 2 },
        ]

        const result = aggregateUsersTasks(users, projects, tasks)

        const ivan = getUserWorkload(result.users, 1)
        const anna = getUserWorkload(result.users, 2)

        expect(ivan).toBeDefined()
        expect(anna).toBeDefined()
        expect(ivan?.total_estimate).toBe(10)
        expect(anna?.total_estimate).toBe(4)
        expect(ivan?.projects_estimates).toHaveLength(2)
        expect(anna?.projects_estimates).toHaveLength(1)

        const alpha = ivan?.projects_estimates.find((project) => project.project_id === 10)
        const beta = ivan?.projects_estimates.find((project) => project.project_id === 20)

        expect(alpha?.total_estimate).toBe(8)
        expect(alpha?.tasks).toHaveLength(2)
        expect(beta?.total_estimate).toBe(2)
        expect(beta?.tasks).toHaveLength(1)
    })

    it('исключает пользователей без задач', () => {
        const users: User[] = [
            { id: 1, name: 'Ivan' },
            { id: 2, name: 'Anna' },
        ]
        const projects: Project[] = [{ id: 10, name: 'Alpha' }]
        const tasks: Task[] = [{ id: 101, name: 'A', estimate: 3, project_id: 10, responsible_id: 1 }]

        const result = aggregateUsersTasks(users, projects, tasks)

        expect(result.users).toHaveLength(1)
        expect(result.users[0]?.user_id).toBe(1)
    })

    it('игнорирует задачи с responsible_id = null', () => {
        const users: User[] = [{ id: 1, name: 'Ivan' }]
        const projects: Project[] = [{ id: 10, name: 'Alpha' }]
        const tasks: Task[] = [
            { id: 101, name: 'A', estimate: 3, project_id: 10, responsible_id: null },
            { id: 102, name: 'B', estimate: 2, project_id: 10, responsible_id: 1 },
        ]

        const result = aggregateUsersTasks(users, projects, tasks)

        expect(result.users).toHaveLength(1)
        expect(result.users[0]?.total_estimate).toBe(2)
        expect(result.users[0]?.projects_estimates[0]?.tasks).toHaveLength(1)
        expect(result.users[0]?.projects_estimates[0]?.tasks[0]?.id).toBe(102)
    })

    it('игнорирует задачи с невалидными project_id или responsible_id связями', () => {
        const users: User[] = [{ id: 1, name: 'Ivan' }]
        const projects: Project[] = [{ id: 10, name: 'Alpha' }]
        const tasks: Task[] = [
            { id: 101, name: 'A', estimate: 3, project_id: 999, responsible_id: 1 },
            { id: 102, name: 'B', estimate: 2, project_id: 10, responsible_id: 999 },
            { id: 103, name: 'C', estimate: 4, project_id: 10, responsible_id: 1 },
        ]

        const result = aggregateUsersTasks(users, projects, tasks)

        expect(result.users).toHaveLength(1)
        expect(result.users[0]?.total_estimate).toBe(4)
        expect(result.users[0]?.projects_estimates[0]?.tasks).toHaveLength(1)
        expect(result.users[0]?.projects_estimates[0]?.tasks[0]?.id).toBe(103)
    })
})
