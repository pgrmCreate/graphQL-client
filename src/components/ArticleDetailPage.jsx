import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery } from '@apollo/client/react'
import { COMMENT_FIELDS } from '../graphql/fragments'
import { DELETE_ARTICLE, GET_ARTICLE, LIKE_ARTICLE } from '../graphql/articles'
import { CREATE_COMMENT, DELETE_COMMENT } from '../graphql/comments'
import { CommentForm } from './CommentForm'
import { StatusMessage } from './StatusMessage'

export function ArticleDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const articleId = Number(id)

  const { data, error, loading, refetch } = useQuery(GET_ARTICLE, {
    variables: { id: articleId },
    skip: Number.isNaN(articleId),
  })

  const [likeArticle] = useMutation(LIKE_ARTICLE)

  const [createComment, { loading: isCreatingComment }] = useMutation(CREATE_COMMENT, {
    update(cache, { data: mutationData }) {
      const createdComment = mutationData?.createComment

      if (!createdComment) {
        return
      }

      // La mutation retourne seulement le commentaire cree. Apollo ne sait pas tout seul
      // dans quelle liste l'ajouter, donc on modifie le champ comments de l'article en cache.
      cache.modify({
        id: cache.identify({ __typename: 'ArticleModel', id: articleId }),
        fields: {
          comments(existingCommentRefs = [], { readField }) {
            const alreadyExists = existingCommentRefs.some(
              (commentRef) => readField('id', commentRef) === createdComment.id,
            )

            if (alreadyExists) {
              return existingCommentRefs
            }

            const newCommentRef = cache.writeFragment({
              data: createdComment,
              fragment: COMMENT_FIELDS,
            })

            return [...existingCommentRefs, newCommentRef]
          },
        },
      })
    },
  })

  const [deleteComment, { loading: isDeletingComment }] = useMutation(DELETE_COMMENT, {
    update(cache, { data: mutationData }) {
      const deletedComment = mutationData?.deleteComment

      if (!deletedComment) {
        return
      }

      // Ici on retire la reference du commentaire dans la liste comments, puis on supprime l'objet
      // normalise pour eviter de garder des donnees inutiles dans le cache.
      cache.modify({
        id: cache.identify({ __typename: 'ArticleModel', id: articleId }),
        fields: {
          comments(existingCommentRefs = [], { readField }) {
            return existingCommentRefs.filter(
              (commentRef) => readField('id', commentRef) !== deletedComment.id,
            )
          },
        },
      })
      cache.evict({ id: cache.identify(deletedComment) })
      cache.gc()
    },
  })

  const [deleteArticle, { loading: isDeletingArticle }] = useMutation(DELETE_ARTICLE, {
    update(cache, { data: mutationData }) {
      const deletedArticle = mutationData?.deleteArticle

      if (deletedArticle) {
        cache.evict({ id: cache.identify(deletedArticle) })
        cache.gc()
      }
    },
    refetchQueries: ['GetArticles'],
  })

  const article = data?.article

  function handleLike() {
    if (!article) {
      return
    }

    likeArticle({
      variables: { id: article.id },
      optimisticResponse: {
        likeArticle: {
          __typename: 'ArticleModel',
          id: article.id,
          title: article.title,
          content: article.content,
          likes: article.likes + 1,
        },
      },
    })
  }

  async function handleCreateComment(input) {
    await createComment({
      variables: {
        input: {
          articleId,
          ...input,
        },
      },
    })
  }

  async function handleDeleteComment(commentId) {
    await deleteComment({ variables: { id: commentId } })
  }

  async function handleDeleteArticle() {
    const confirmed = window.confirm(`Supprimer "${article.title}" ?`)

    if (!confirmed) {
      return
    }

    await deleteArticle({ variables: { id: article.id } })
    navigate('/')
  }

  if (loading && !data) {
    return <StatusMessage title="Chargement de l'article" description="Apollo lit l'article et ses commentaires." />
  }

  if (error) {
    return (
      <StatusMessage
        title="Impossible de charger l'article"
        description={error.message}
        action={<button onClick={() => refetch()}>Reessayer</button>}
      />
    )
  }

  if (!article) {
    return (
      <StatusMessage
        title="Article introuvable"
        description="Le backend a repondu null pour cet identifiant."
        action={<Link className="button" to="/">Retour aux articles</Link>}
      />
    )
  }

  return (
    <section className="detail-layout">
      <article className="detail-main">
        <p className="article-meta">Article #{article.id}</p>
        <h1>{article.title}</h1>
        <p className="article-content">{article.content}</p>

        <div className="detail-actions">
          <span className="likes">{article.likes} likes</span>
          <button type="button" onClick={handleLike}>Like</button>
          <Link className="button" to={`/articles/${article.id}/edit`}>Modifier</Link>
          <button type="button" className="danger" disabled={isDeletingArticle} onClick={handleDeleteArticle}>
            Supprimer
          </button>
        </div>
      </article>

      <aside className="comments-panel">
        <h2>Commentaires</h2>
        <CommentForm loading={isCreatingComment} onSubmit={handleCreateComment} />

        <div className="comments-list">
          {article.comments.length === 0 ? (
            <p className="muted">Aucun commentaire pour cet article.</p>
          ) : (
            article.comments.map((comment) => (
              <article className="comment-item" key={comment.id}>
                <div>
                  <strong>{comment.author}</strong>
                  <time dateTime={comment.createdAt}>
                    {new Intl.DateTimeFormat('fr-FR', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    }).format(new Date(comment.createdAt))}
                  </time>
                </div>
                <p>{comment.content}</p>
                <button
                  type="button"
                  className="text-danger"
                  disabled={isDeletingComment}
                  onClick={() => handleDeleteComment(comment.id)}
                >
                  Supprimer
                </button>
              </article>
            ))
          )}
        </div>
      </aside>
    </section>
  )
}
