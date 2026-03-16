import type { ReactElement } from 'react'
import { useUsersWorkload } from './hooks/useUsersWorkload'
import { UsersWorkloadView } from './UsersWorkloadView'

export const UsersWorkload = (): ReactElement => {
    const { data, errorMessage, isLoading } = useUsersWorkload()

    return <UsersWorkloadView data={data} errorMessage={errorMessage} isLoading={isLoading} />
}
