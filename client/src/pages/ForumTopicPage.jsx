import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { forumAPI } from '../services/api'

export default function ForumTopicPage() {
  const { topicId } = useParams()
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await forumAPI.getPosts(topicId)
        if (res.data.success) setPosts(res.data.data.posts)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [topicId])

  const createPost = async () => {
    if (!content.trim()) return
    const res = await forumAPI.createPost(topicId, { content })
    if (res.data.success) {
      setPosts([...posts, res.data.data.post])
      setContent('')
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <h2 className="text-xl font-bold mb-4">Topic</h2>
      <div className="mb-4">
        <textarea className="input w-full" rows={3} placeholder="Write a post..." value={content} onChange={(e) => setContent(e.target.value)} />
        <div className="mt-2 flex justify-end">
          <button onClick={createPost} className="btn btn-primary">Post</button>
        </div>
      </div>
      {loading ? (
        <div>Loading…</div>
      ) : posts.length === 0 ? (
        <div className="text-gray-600">No posts yet</div>
      ) : (
        <div className="space-y-3">
          {posts.map((p) => (
            <div key={p.id} className="p-4 border border-gray-200 rounded">
              <div className="text-sm text-gray-500 mb-1">By {p.first_name} {p.last_name}</div>
              <div className="text-gray-900">{p.content}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}


