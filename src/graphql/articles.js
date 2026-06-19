import { gql } from '@apollo/client'
import { ARTICLE_CARD_FIELDS, COMMENT_FIELDS, PAGINATION_FIELDS } from './fragments'

export const GET_ARTICLES = gql`
  query GetArticles($page: Int!, $limit: Int!) {
    articles(page: $page, limit: $limit) {
      items {
        ...ArticleCardFields
      }
      pagination {
        ...PaginationFields
      }
    }
  }
  ${ARTICLE_CARD_FIELDS}
  ${PAGINATION_FIELDS}
`

export const GET_ARTICLE = gql`
  query GetArticle($id: Int!) {
    article(id: $id) {
      ...ArticleCardFields
      # Le front demande explicitement comments. GraphQL n'envoie ce champ que si le client le selectionne.
      # Cote backend, le @ResolveField comments est appele uniquement pour cette requete de detail.
      comments {
        ...CommentFields
      }
    }
  }
  ${ARTICLE_CARD_FIELDS}
  ${COMMENT_FIELDS}
`

export const CREATE_ARTICLE = gql`
  mutation CreateArticle($input: CreateArticleInput!) {
    createArticle(input: $input) {
      ...ArticleCardFields
    }
  }
  ${ARTICLE_CARD_FIELDS}
`

export const UPDATE_ARTICLE = gql`
  mutation UpdateArticle($id: Int!, $input: UpdateArticleInput!) {
    updateArticle(id: $id, input: $input) {
      ...ArticleCardFields
    }
  }
  ${ARTICLE_CARD_FIELDS}
`

export const LIKE_ARTICLE = gql`
  mutation LikeArticle($id: Int!) {
    likeArticle(id: $id) {
      ...ArticleCardFields
    }
  }
  ${ARTICLE_CARD_FIELDS}
`

export const DELETE_ARTICLE = gql`
  mutation DeleteArticle($id: Int!) {
    deleteArticle(id: $id) {
      id
      title
    }
  }
`
