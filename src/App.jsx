import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import { Layout } from './components/Layout'
import { ArticleDetailPage } from './components/ArticleDetailPage'
import { ArticleFormPage } from './components/ArticleFormPage'
import { ArticleListPage } from './components/ArticleListPage'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ArticleListPage />} />
        <Route path="/articles/new" element={<ArticleFormPage />} />
        <Route path="/articles/:id" element={<ArticleDetailPage />} />
        <Route path="/articles/:id/edit" element={<ArticleFormPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default App
