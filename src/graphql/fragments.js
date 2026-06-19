import { gql } from '@apollo/client'

// Les fragments evitent de dupliquer les memes champs dans plusieurs operations.
// Apollo normalise les objets par __typename + id : si deux operations retournent ce fragment,
// elles alimentent le meme article dans le cache.
export const ARTICLE_CARD_FIELDS = gql`
  fragment ArticleCardFields on ArticleModel {
    id
    title
    content
    likes
  }
`

export const COMMENT_FIELDS = gql`
  fragment CommentFields on CommentModel {
    id
    articleId
    author
    content
    createdAt
  }
`

export const PAGINATION_FIELDS = gql`
  fragment PaginationFields on PaginationModel {
    page
    limit
    totalItems
    totalPages
    hasNextPage
    hasPreviousPage
  }
`
