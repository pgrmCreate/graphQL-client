import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery } from '@apollo/client/react'
import { CREATE_ARTICLE, GET_ARTICLE, UPDATE_ARTICLE } from '../graphql/articles'
import { StatusMessage } from './StatusMessage'

const emptyArticle = {
  title: '',
  content: '',
}

export function ArticleFormPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const articleId = id ? Number(id) : null
  const isEditMode = articleId !== null

  const { data, error, loading } = useQuery(GET_ARTICLE, {
    variables: { id: articleId },
    skip: !isEditMode,
  })

  const [createArticle, { loading: isCreating }] = useMutation(CREATE_ARTICLE)
  const [updateArticle, { loading: isUpdating }] = useMutation(UPDATE_ARTICLE)

  if (loading && isEditMode) {
    return <StatusMessage title="Chargement du formulaire" description="Apollo lit l'article a modifier." />
  }

  if (error) {
    return <StatusMessage title="Impossible de charger l'article" description={error.message} />
  }

  if (isEditMode && !data?.article) {
    return (
      <StatusMessage
        title="Article introuvable"
        description="Impossible de modifier un article absent du backend."
        action={<Link className="button" to="/">Retour</Link>}
      />
    )
  }

  const initialForm = isEditMode
    ? {
        title: data.article.title,
        content: data.article.content,
      }
    : emptyArticle

  return (
    <ArticleEditorForm
      key={isEditMode ? articleId : 'create'}
      articleId={articleId}
      createArticle={createArticle}
      initialForm={initialForm}
      isCreating={isCreating}
      isEditMode={isEditMode}
      isUpdating={isUpdating}
      navigate={navigate}
      updateArticle={updateArticle}
    />
  )
}

function ArticleEditorForm({
  articleId,
  createArticle,
  initialForm,
  isCreating,
  isEditMode,
  isUpdating,
  navigate,
  updateArticle,
}) {
  const [form, setForm] = useState(initialForm)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isEditMode) {
      const result = await updateArticle({
        variables: {
          id: articleId,
          input: {
            title: form.title.trim(),
            content: form.content.trim(),
          },
        },
      })

      // updateArticle retourne le meme ArticleModel normalise. Apollo met donc a jour
      // automatiquement les ecrans qui lisent deja cet article dans le cache.
      navigate(`/articles/${result.data.updateArticle.id}`)
      return
    }

    const result = await createArticle({
      variables: {
        input: {
          title: form.title.trim(),
          content: form.content.trim(),
        },
      },
      // Apres creation, la liste paginee et son total changent. On relit donc GetArticles
      // plutot que de reconstruire a la main toutes les pages possibles dans le cache.
      refetchQueries: ['GetArticles'],
    })

    navigate(`/articles/${result.data.createArticle.id}`)
  }

  const isDisabled = isCreating || isUpdating || !form.title.trim() || !form.content.trim()

  return (
    <section className="form-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{isEditMode ? 'Mutation UpdateArticle' : 'Mutation CreateArticle'}</p>
          <h1>{isEditMode ? 'Modifier un article' : 'Creer un article'}</h1>
        </div>
      </div>

      <form className="article-form" onSubmit={handleSubmit}>
        <label>
          Titre
          <input name="title" value={form.title} onChange={handleChange} placeholder="Titre de l'article" />
        </label>

        <label>
          Contenu
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            placeholder="Contenu de l'article"
            rows="8"
          />
        </label>

        <div className="form-actions">
          <Link className="button" to={isEditMode ? `/articles/${articleId}` : '/'}>
            Annuler
          </Link>
          <button type="submit" className="primary" disabled={isDisabled}>
            {isCreating || isUpdating ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </section>
  )
}
