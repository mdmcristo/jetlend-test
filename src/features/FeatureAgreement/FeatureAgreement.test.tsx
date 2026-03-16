/** @jest-environment jsdom */

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals'

jest.mock('./FeatureAgreement.module.css', () => ({
    __esModule: true,
    default: {},
}))

import { FeatureAgreement } from '@/features/FeatureAgreement/FeatureAgreement'

const MODAL_CLOSE_ANIMATION_MS = 240
const AGREEMENT_LOCK_MS = 5000

const getTriggerButton = (): HTMLElement => {
    return screen.getByRole('button', { name: 'Выполнить действие' })
}

const clickTriggerAction = (): void => {
    fireEvent.click(getTriggerButton())
}

const getAgreementDialog = (): HTMLElement => {
    return screen.getByRole('dialog', { name: 'Согласие с правилами' })
}

const queryAgreementDialog = (): HTMLElement | null => {
    return screen.queryByRole('dialog', { name: 'Согласие с правилами' })
}

const getSuccessDialog = (): HTMLElement => {
    return screen.getByRole('dialog', { name: 'Действие выполнено' })
}

const getConfirmButton = (label: string): HTMLButtonElement => {
    return screen.getByRole('button', { name: label }) as HTMLButtonElement
}

const advanceTime = (milliseconds: number): void => {
    act(() => {
        jest.advanceTimersByTime(milliseconds)
    })
}

describe('FeatureAgreement', () => {
    beforeEach(() => {
        jest.useFakeTimers()

        const modalRoot = document.createElement('div')
        modalRoot.id = 'modal-root'
        document.body.appendChild(modalRoot)
    })

    afterEach(() => {
        cleanup()
        jest.runOnlyPendingTimers()
        jest.useRealTimers()
        document.body.innerHTML = ''
    })

    it('открывает модалку по кнопке выполнения действия до подтверждения', () => {
        render(<FeatureAgreement />)

        clickTriggerAction()

        expect(getAgreementDialog()).toBeTruthy()
    })

    it('блокирует подтверждение 5 секунд и меняет текст кнопки 5..1', () => {
        render(<FeatureAgreement />)
        clickTriggerAction()

        const labels = ['Подтвердить (5)', 'Подтвердить (4)', 'Подтвердить (3)', 'Подтвердить (2)', 'Подтвердить (1)']
        labels.forEach((label, index) => {
            const confirmButton = getConfirmButton(label)
            expect(confirmButton.disabled).toBe(true)

            if (index < labels.length - 1) {
                advanceTime(1000)
            }
        })
    })

    it('активирует кнопку подтверждения после истечения 5 секунд', () => {
        render(<FeatureAgreement />)
        clickTriggerAction()

        advanceTime(AGREEMENT_LOCK_MS)

        const confirmButton = getConfirmButton('Подтвердить')
        expect(confirmButton.disabled).toBe(false)
    })

    it('закрывает модалку по кнопке "Отмена" и по крестику', () => {
        render(<FeatureAgreement />)

        clickTriggerAction()
        fireEvent.click(screen.getByRole('button', { name: 'Отмена' }))
        advanceTime(MODAL_CLOSE_ANIMATION_MS)
        expect(queryAgreementDialog()).toBeNull()

        clickTriggerAction()
        fireEvent.click(screen.getByRole('button', { name: 'Закрыть окно согласия' }))
        advanceTime(MODAL_CLOSE_ANIMATION_MS)
        expect(queryAgreementDialog()).toBeNull()
        expect(screen.queryByRole('dialog', { name: 'Действие выполнено' })).toBeNull()
    })

    it('закрывает модалку по клику на overlay и не выполняет действие', () => {
        render(<FeatureAgreement />)
        clickTriggerAction()

        const overlay = getAgreementDialog().parentElement as HTMLElement
        fireEvent.click(overlay)
        advanceTime(MODAL_CLOSE_ANIMATION_MS)

        expect(queryAgreementDialog()).toBeNull()
        expect(screen.queryByRole('dialog', { name: 'Действие выполнено' })).toBeNull()
    })

    it('сбрасывает таймер на 5 секунд при повторном открытии модалки', () => {
        render(<FeatureAgreement />)

        clickTriggerAction()
        advanceTime(2000)
        expect(getConfirmButton('Подтвердить (3)').disabled).toBe(true)

        fireEvent.click(screen.getByRole('button', { name: 'Отмена' }))
        advanceTime(MODAL_CLOSE_ANIMATION_MS)
        expect(queryAgreementDialog()).toBeNull()

        clickTriggerAction()
        expect(getConfirmButton('Подтвердить (5)').disabled).toBe(true)
    })

    it('по подтверждению закрывает модалку согласия и выполняет действие', () => {
        render(<FeatureAgreement />)

        clickTriggerAction()
        advanceTime(AGREEMENT_LOCK_MS)

        fireEvent.click(getConfirmButton('Подтвердить'))

        expect(getSuccessDialog()).toBeTruthy()
        advanceTime(MODAL_CLOSE_ANIMATION_MS)
        expect(queryAgreementDialog()).toBeNull()
    })

    it('после подтверждения повторно выполняет действие сразу, без модалки согласия', () => {
        render(<FeatureAgreement />)

        clickTriggerAction()
        advanceTime(AGREEMENT_LOCK_MS)
        fireEvent.click(getConfirmButton('Подтвердить'))
        advanceTime(MODAL_CLOSE_ANIMATION_MS)

        fireEvent.click(screen.getByRole('button', { name: 'Понятно' }))
        advanceTime(MODAL_CLOSE_ANIMATION_MS)

        clickTriggerAction()

        expect(queryAgreementDialog()).toBeNull()
        expect(getSuccessDialog()).toBeTruthy()
    })
})
