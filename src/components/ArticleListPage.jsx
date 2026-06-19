import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery } from '@apollo/client/react'
import { DELETE_ARTICLE, GET_ARTICLES, LIKE_ARTICLE } from '../graphql/articles'
import { StatusMessage } from './StatusMessage'

const PAGE_SIZE = 5

export function ArticleListPage() {
  const [page, setPage] = useState(1)

  const { data, error, loading, refetch } = useQuery(GET_ARTICLES, {
    variables: { page, limit: PAGE_SIZE },
    // cache-and-network affiche rapidement le cache Apollo, puis relance un appel reseau.
    // C'est pratique en demo pour voir la difference cache local / source backend.
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true,
  })

  const [likeArticle] = useMutation(LIKE_ARTICLE)

  const [deleteArticle, { loading: isDeleting }] = useMutation(DELETE_ARTICLE, {
    update(cache, { data: mutationData }) {
      const deletedArticle = mutationData?.deleteArticle

      if (!deletedArticle) {
        return
      }

      // On retire l'objet normalise du cache. Les ecrans qui pointent vers cet article
      // n'utiliseront plus une ancienne version apres la suppression.
      cache.evict({ id: cache.identify(deletedArticle) })
      cache.gc()
    },
    // La suppression change aussi la pagination. Le plus simple ici est de relire les listes actives.
    refetchQueries: ['GetArticles'],
  })

  const pageInfo = data?.articles.pagination
  const articles = data?.articles.items ?? []

  function handleLike(article) {
    likeArticle({
      variables: { id: article.id },
      // optimisticResponse met a jour l'interface avant la reponse serveur.
      // Si le backend echoue, Apollo annule cette valeur optimiste automatiquement.
      optimisticResponse: {
        likeArticle: {
          __typename: 'ArticleModel',
          ...article,
          likes: article.likes + 1,
        },
      },
    })
  }

  async function handleDelete(article) {
    const confirmed = window.confirm(`Supprimer "${article.title}" ?`)

    if (!confirmed) {
      return
    }

    await deleteArticle({ variables: { id: article.id } })
  }

  if (loading && !data) {
    return <StatusMessage title="Chargement des articles" description="Apollo interroge le backend GraphQL." />
  }

  if (error) {
    return (
      <StatusMessage
        title="Impossible de charger les articles"
        description={error.message}
        action={<button onClick={() => refetch()}>Reessayer</button>}
      />
    )
  }

  return (
    <section className="stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Demo GraphQL</p>
          <h1>Articles</h1>
        </div>
        <Link className="button primary" to="/articles/new">Nouvel article</Link>
      </div>

      {loading ? <p className="inline-status">Synchronisation Apollo en cours...</p> : null}

      <div className="article-grid">
        {articles.map((article) => (
          <article className="article-card" key={article.id}>
            <div>
              <p className="article-meta">Article #{article.id}</p>
              <h2>{article.title}</h2>
              <p>{article.content}</p>
            </div>

            <div className="article-actions">
              <span className="likes">{article.likes} likes</span>
              <button type="button" onClick={() => handleLike(article)}>Like</button>
              <Link className="button" to={`/articles/${article.id}`}>Detail</Link>
              <button type="button" className="danger" disabled={isDeleting} onClick={() => handleDelete(article)}>
                Supprimer
              </button>
            </div>
          </article>
        ))}
      </div>

      <footer className="pagination">
        <button type="button" disabled={!pageInfo?.hasPreviousPage} onClick={() => setPage((value) => value - 1)}>
          Precedent
        </button>
        <span>
          Page {pageInfo?.page ?? page} / {pageInfo?.totalPages ?? 1}
        </span>
        <button type="button" disabled={!pageInfo?.hasNextPage} onClick={() => setPage((value) => value + 1)}>
          Suivant
        </button>
      </footer>
    </section>
  )
}
