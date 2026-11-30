import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import PostForm from '../components/PostForm.jsx'

// TODO (student): Implement edit flow.
// Suggested steps:
// 1) Fetch existing post with GET /api/posts/:id.
// 2) Pass fetched data to PostForm as initialData.
// 3) On submit, send PUT /api/posts/:id.
// 4) Navigate back to /posts/:id after successful save.
function EditPostPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

useEffect(() => {
  async function fetchPost() {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/posts/${id}`)
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load post')
      }
      setPost(data)
    } catch (error) {
      setPost(null)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }
  fetchPost()
}, [id])

async function handleSubmit(e) {
  e.preventDefault()
  setSubmitting(true)
  setError(null)

  const formData = new FormData(e.currentTarget)

  const updatedPost = {
    title: formData.get('title'),
    author: formData.get('author'),
    content: formData.get('content')
  }
  try {
    const response = await fetch(`/api/posts/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedPost)
    })
    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error || 'Failed to update post')
    }
    navigate(`/posts/${id}`)
  } catch (error) {
    setError(error.message)
  } finally {
    setSubmitting(false)
  }
}

  if (loading) return <p className="status-msg">Loading…</p>
  if (error && !post) return <p className="status-msg error">{error}</p>
  if (!post) return <p className="status-msg">Post not found.</p>

  return (
    <div>
      <h1 className="page-title">Edit post</h1>
      {error && <p className="status-msg error">{error}</p>}
      <PostForm
        key={post._id}
        initialData={post}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </div>
  )
}

export default EditPostPage
