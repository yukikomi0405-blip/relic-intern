import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { Gifts } from '@/pages/Gifts'
import { GrandchildForm } from '@/pages/GrandchildForm'
import { Home } from '@/pages/Home'
import { Log } from '@/pages/Log'
import { Order } from '@/pages/Order'
import { Record } from '@/pages/Record'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="add" element={<GrandchildForm />} />
          <Route path="grandchild/:id/edit" element={<GrandchildForm />} />
          <Route path="grandchild/:id/gifts" element={<Gifts />} />
          <Route path="grandchild/:id/order" element={<Order />} />
          <Route path="grandchild/:id/record" element={<Record />} />
          <Route path="log" element={<Log />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
