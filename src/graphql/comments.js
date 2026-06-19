import { gql } from '@apollo/client'
import { COMMENT_FIELDS } from './fragments'

export const CREATE_COMMENT = gql`
  mutation CreateComment($input: CreateCommentInput!) {
    createComment(input: $input) {
      ...CommentFields
    }
  }
  ${COMMENT_FIELDS}
`

export const DELETE_COMMENT = gql`
  mutation DeleteComment($id: Int!) {
    deleteComment(id: $id) {
      ...CommentFields
    }
  }
  ${COMMENT_FIELDS}
`
