import { RouterProvider } from 'react-router-dom'
import { Providers } from '@/app/providers'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { router } from '@/app/router'

function App() {
  return (
    <ErrorBoundary>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </ErrorBoundary>
  )
}

export default App
