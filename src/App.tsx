import React, { Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import Layout from './layout/Layout'
import Main from './pages/main/Main'
import { LogIn, SignUp, Folders, Debts } from './router/router.js'
import Wellcome from './components/welcome/Wellcome'
import useStore from './store/Zustand.js'



const isAuth = localStorage.getItem('refresh')





const App = () => {
  const { dark } = useStore()

  React.useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [dark])

  const router = createBrowserRouter([
    {
      path: '/login',
      element: <Suspense>
        <LogIn />
      </Suspense>

    },
    {
      path: '/signup',
      element: <Suspense>
        <SignUp />
      </Suspense>
    },
    {
      path: '/',
      element: !isAuth ? <Suspense>
        <Wellcome />
      </Suspense> : <Layout />,
      children: [
        {
          index: true,
          element: <Suspense fallback={null}>
            <Main />
          </Suspense>
        },
        {
          path: '/folders',
          element: <Suspense fallback={null}>
            <Folders />
          </Suspense>
        },
        {
          path: '/debts',
          element: <Suspense fallback={null}>
            <Debts />
          </Suspense>
        }
      ]
    }
  ])
  return <RouterProvider router={router} />
}

export default App