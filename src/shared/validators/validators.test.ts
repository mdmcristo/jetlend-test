import { describe, expect, it } from '@jest/globals'
import {
    isFiniteNonNegativeNumber,
    isNonEmptyString,
    isPositiveInteger,
} from '@/shared/validators/validators'

describe('shared validators', () => {
    describe('isPositiveInteger', () => {
        it('возвращает true только для положительных целых чисел', () => {
            expect(isPositiveInteger(1)).toBe(true)
            expect(isPositiveInteger(42)).toBe(true)
        })

        it('возвращает false для нуля, отрицательных, дробных и не-чисел', () => {
            expect(isPositiveInteger(0)).toBe(false)
            expect(isPositiveInteger(-1)).toBe(false)
            expect(isPositiveInteger(1.5)).toBe(false)
            expect(isPositiveInteger(Number.NaN)).toBe(false)
            expect(isPositiveInteger(Number.POSITIVE_INFINITY)).toBe(false)
            expect(isPositiveInteger('1')).toBe(false)
            expect(isPositiveInteger(null)).toBe(false)
        })
    })

    describe('isFiniteNonNegativeNumber', () => {
        it('возвращает true для конечных неотрицательных чисел', () => {
            expect(isFiniteNonNegativeNumber(0)).toBe(true)
            expect(isFiniteNonNegativeNumber(3)).toBe(true)
            expect(isFiniteNonNegativeNumber(2.5)).toBe(true)
        })

        it('возвращает false для отрицательных и невалидных значений', () => {
            expect(isFiniteNonNegativeNumber(-0.1)).toBe(false)
            expect(isFiniteNonNegativeNumber(Number.NaN)).toBe(false)
            expect(isFiniteNonNegativeNumber(Number.POSITIVE_INFINITY)).toBe(false)
            expect(isFiniteNonNegativeNumber(Number.NEGATIVE_INFINITY)).toBe(false)
            expect(isFiniteNonNegativeNumber('2')).toBe(false)
            expect(isFiniteNonNegativeNumber(undefined)).toBe(false)
        })
    })

    describe('isNonEmptyString', () => {
        it('возвращает true для непустой строки после trim', () => {
            expect(isNonEmptyString('a')).toBe(true)
            expect(isNonEmptyString('  hello  ')).toBe(true)
        })

        it('возвращает false для пустых, пробельных и не-строк', () => {
            expect(isNonEmptyString('')).toBe(false)
            expect(isNonEmptyString('   ')).toBe(false)
            expect(isNonEmptyString(1)).toBe(false)
            expect(isNonEmptyString(null)).toBe(false)
            expect(isNonEmptyString(undefined)).toBe(false)
        })
    })
})
