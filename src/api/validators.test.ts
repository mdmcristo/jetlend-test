import { describe, expect, it } from '@jest/globals'
import type { ApiResponse } from '@/types/domain'
import { isApiResponse } from '@/api/validators'

describe('isApiResponse', () => {
    it('возвращает false для null и примитивов', () => {
        expect(isApiResponse(null)).toBe(false)
        expect(isApiResponse(undefined)).toBe(false)
        expect(isApiResponse('text')).toBe(false)
        expect(isApiResponse(123)).toBe(false)
        expect(isApiResponse(true)).toBe(false)
    })

    it('возвращает false для объекта без поля data', () => {
        expect(isApiResponse({ status: 'OK' })).toBe(false)
        expect(isApiResponse({ status: 'ERROR' })).toBe(false)
    })

    it('возвращает false для объекта с невалидным status', () => {
        expect(isApiResponse({ status: 'PENDING', data: [] })).toBe(false)
        expect(isApiResponse({ status: '', data: {} })).toBe(false)
    })

    it('возвращает true для валидного ответа со статусом OK', () => {
        const payload: ApiResponse<number[]> = {
            status: 'OK',
            data: [1, 2, 3],
        }

        expect(isApiResponse<number[]>(payload)).toBe(true)
    })

    it('возвращает true для валидного ответа со статусом ERROR', () => {
        const payload: ApiResponse<{ message: string }> = {
            status: 'ERROR',
            data: { message: 'bad request' },
        }

        expect(isApiResponse<{ message: string }>(payload)).toBe(true)
    })
})
