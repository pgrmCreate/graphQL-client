import { useState } from 'react'

const initialState = {
  author: '',
  content: '',
}

export function CommentForm({ loading, onSubmit }) {
  const [form, setForm] = useState(initialState)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    await onSubmit({
      author: form.author.trim(),
      content: form.content.trim(),
    })

    setForm(initialState)
  }

  const isDisabled = loading || !form.author.trim() || !form.content.trim()

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <label>
        Auteur
        <input name="author" value={form.author} onChange={handleChange} placeholder="Ada" />
      </label>
      <label>
        Commentaire
        <textarea name="content" value={form.content} onChange={handleChange} placeholder="Votre retour..." rows="4" />
      </label>
      <button type="submit" className="primary" disabled={isDisabled}>
        {loading ? 'Envoi...' : 'Ajouter'}
      </button>
    </form>
  )
}
