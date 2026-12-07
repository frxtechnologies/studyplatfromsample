import { Page } from '@/components/shell/AppShell'
import { ButtonLink } from '@/components/ui/controls'
import { EmptyState } from '@/components/ui/display'

export default function NotFound() {
  return (
    <Page>
      <h1 className="sr-only">Page not found</h1>
      <div className="panel">
        <EmptyState
          title="This page does not exist"
          description="The address may be old or mistyped."
          action={
            <>
              <ButtonLink variant="primary" to="/">
                Go to Home
              </ButtonLink>
              <ButtonLink to="/subjects">My subjects</ButtonLink>
            </>
          }
        />
      </div>
    </Page>
  )
}
