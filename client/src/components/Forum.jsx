import React, { useEffect, useState } from 'react';
import { forumAPI } from '../services/api'
import { Link, useNavigate } from 'react-router-dom'

export default function Forum() {
  const [topics, setTopics] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const load = async () => {
      try {
        const res = await forumAPI.getTopics()
        if (res.data.success) setTopics(res.data.data.topics)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const createTopic = async () => {
    if (!title.trim()) return
    const res = await forumAPI.createTopic({ title, description })
    if (res.data.success) {
      const topic = res.data.data.topic
      setTopics([topic, ...topics])
      setTitle('')
      setDescription('')
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <h2 className="text-xl font-bold mb-4">Community Forum</h2>
      {/* Create topic */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input className="input" placeholder="Topic title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className="input md:col-span-2" placeholder="Short description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button onClick={createTopic} className="btn btn-primary md:col-span-3">Create Topic</button>
      </div>

      {loading ? (
        <div>Loading…</div>
      ) : topics.length === 0 ? (
        <div className="text-gray-600">No topics yet</div>
      ) : (
        <div className="divide-y divide-gray-100">
          {topics.map((t) => (
            <div key={t.id} className="py-4 flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold">{t.title}</div>
                <div className="text-sm text-gray-600">{t.description}</div>
                <div className="text-xs text-gray-500 mt-1">Posts: {t.posts_count} • Views: {t.views_count}</div>
              </div>
              <button onClick={() => navigate(`/forum/${t.id}`)} className="btn btn-outline btn-sm">Open</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
