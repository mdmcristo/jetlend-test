import { useEffect, useState } from 'react'
import { getUsersWorkload } from '@/services/getUsersWorkload'
import type { UsersWorkloadDto } from '@/types/domain'

interface UseUsersWorkloadResult {
    data: UsersWorkloadDto | null
    errorMessage: string | null
    isLoading: boolean
}

export const useUsersWorkload = (): UseUsersWorkloadResult => {
    const [data, setData] = useState<UsersWorkloadDto | null>(null)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const abortController = new AbortController()

        const load = async (): Promise<void> => {
            try {
                const result = await getUsersWorkload(abortController.signal)
                setData(result)
                setErrorMessage(null)
            } catch (error) {
                if (abortController.signal.aborted) {
                    return
                }

                const message = error instanceof Error
                    ? error.message
                    : 'Не удалось загрузить агрегированные данные.'

                setErrorMessage(message)
                setData(null)
            } finally {
                if (!abortController.signal.aborted) {
                    setIsLoading(false)
                }
            }
        }

        void load()

        return () => {
            abortController.abort()
        }
    }, [])

    return {
        data,
        errorMessage,
        isLoading,
    }
}
