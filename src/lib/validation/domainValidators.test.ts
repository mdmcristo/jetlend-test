import { describe, expect, it } from '@jest/globals'
import type { Project, Task, User } from '@/types/domain'
import { isValidProject, isValidTask, isValidUser } from '@/lib/validation/domainValidators'

describe('domainValidators', () => {
    describe('isValidUser', () => {
        it('возвращает true для валидного пользователя', () => {
            const user: User = { id: 1, name: 'Ivan' }

            expect(isValidUser(user)).toBe(true)
        })

        it('возвращает false для невалидного id', () => {
            const user = { id: 0, name: 'Ivan' } as User

            expect(isValidUser(user)).toBe(false)
        })

        it('возвращает false для пустого имени', () => {
            const user = { id: 1, name: '   ' } as User

            expect(isValidUser(user)).toBe(false)
        })
    })

    describe('isValidProject', () => {
        it('возвращает true для валидного проекта', () => {
            const project: Project = { id: 10, name: 'Alpha' }

            expect(isValidProject(project)).toBe(true)
        })

        it('возвращает false для невалидного id', () => {
            const project = { id: -1, name: 'Alpha' } as Project

            expect(isValidProject(project)).toBe(false)
        })

        it('возвращает false для пустого имени', () => {
            const project = { id: 10, name: '' } as Project

            expect(isValidProject(project)).toBe(false)
        })
    })

    describe('isValidTask', () => {
        it('возвращает true для валидной задачи с ответственным', () => {
            const task: Task = {
                id: 100,
                name: 'Implement endpoint',
                estimate: 3,
                project_id: 10,
                responsible_id: 1,
            }

            expect(isValidTask(task)).toBe(true)
        })

        it('возвращает true для валидной задачи без ответственного (null)', () => {
            const task: Task = {
                id: 101,
                name: 'Backlog item',
                estimate: 0,
                project_id: 10,
                responsible_id: null,
            }

            expect(isValidTask(task)).toBe(true)
        })

        it('возвращает false для отрицательной или невалидной оценки', () => {
            const negativeEstimateTask = {
                id: 102,
                name: 'Invalid estimate',
                estimate: -1,
                project_id: 10,
                responsible_id: 1,
            } as Task

            const infiniteEstimateTask = {
                id: 103,
                name: 'Infinite estimate',
                estimate: Number.POSITIVE_INFINITY,
                project_id: 10,
                responsible_id: 1,
            } as Task

            expect(isValidTask(negativeEstimateTask)).toBe(false)
            expect(isValidTask(infiniteEstimateTask)).toBe(false)
        })

        it('возвращает false для невалидных project_id или responsible_id', () => {
            const invalidProjectTask = {
                id: 104,
                name: 'Bad project',
                estimate: 2,
                project_id: 0,
                responsible_id: 1,
            } as Task
            const invalidResponsibleTask = {
                id: 105,
                name: 'Bad responsible',
                estimate: 2,
                project_id: 10,
                responsible_id: -5,
            } as Task

            expect(isValidTask(invalidProjectTask)).toBe(false)
            expect(isValidTask(invalidResponsibleTask)).toBe(false)
        })

        it('возвращает false для пустого имени задачи', () => {
            const task = {
                id: 106,
                name: ' ',
                estimate: 2,
                project_id: 10,
                responsible_id: 1,
            } as Task

            expect(isValidTask(task)).toBe(false)
        })
    })
})
