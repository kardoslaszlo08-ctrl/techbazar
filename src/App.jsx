import { createBrowserRouter, RouterProvider } from 'react-router'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Home } from './pages/Home'
import { Products } from './pages/Products'
import { Login } from './pages/Login'
import { AddProduct } from './pages/AddProduct'
import { UserProfile } from './pages/UserProfile'
import { uploadCateg } from './temp/uploadCateg'
import { EditProduct } from './components/EditProduct'
import { MyProducts } from './pages/MyProducts'


const myRouter = createBrowserRouter([{
  path: '/',
  element: <Layout />,
  children: [
    { index: true, element: <Home /> },
    { path: 'products', element: <Products /> },
    { path: 'login', element: <Login /> },
    {
      element: <ProtectedRoute />,
      children: [
        { path: 'add-product', element: <AddProduct /> },
        { path: 'edit-product/:id', element: <EditProduct /> },
        { path: 'my-products', element: <MyProducts /> },
        { path: 'profile', element: <UserProfile /> },
        
      ]
    }
  ]
}])

export const App = () => {
  return (
    <div>
      <RouterProvider router={myRouter} />
    </div>
  )
}