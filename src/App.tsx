import { UsersWorkload } from '@/features/UsersWorkload/UsersWorkload'
import { FeatureAgreement } from '@/features/FeatureAgreement/FeatureAgreement'
import { PageContainer } from '@/components/ui/PageContainer/PageContainer'
import styles from './App.module.css'

function App() {
    return (
        <>
            <PageContainer>
                <div className={styles.stack}>
                    <FeatureAgreement />
                    <UsersWorkload />
                </div>
            </PageContainer>
            <div id="modal-root" />
        </>
    )
}

export default App
