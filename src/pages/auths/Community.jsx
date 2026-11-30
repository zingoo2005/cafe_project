import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  MapPin,
  Plus,
  Star,
  Trash2,
  User,
} from 'lucide-react'

import { mediaUrl, postApi } from '../../api/cafes'
import { getPostPreviewTags } from '../../utils/postTags'

function unwrapPage(response) {
  const pageData = response.data

  return {
    posts: pageData?.data || [],
    currentPage: pageData?.current_page || 1,
    lastPage: pageData?.last_page || 1,
    total: pageData?.total || 0,
  }
}

function formatDate(value) {
  if (!value) return ''

  return new Date(value).toLocaleDateString()
}

export default function Community({ user }) {
  const [posts, setPosts] = useState([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const pageRef = useRef(1)

  const loadPosts = useCallback(
    async (pageNumber = 1, { showLoading = true } = {}) => {
      try {
        if (showLoading) {
          setLoading(true)
        }

        setError('')

        let result = unwrapPage(await postApi.list(pageNumber))

        if (pageNumber > result.lastPage) {
          result = unwrapPage(await postApi.list(result.lastPage))
        }

        setPosts(result.posts)
        setPage(result.currentPage)
        pageRef.current = result.currentPage
        setLastPage(result.lastPage)
        setTotal(result.total)
      } catch (requestError) {
        console.error('Community post loading failed:', requestError)

        setError(
          requestError.message || 'Unable to load community posts.'
        )
      } finally {
        if (showLoading) {
          setLoading(false)
        }
      }
    },
    []
  )

  useEffect(() => {
    loadPosts()

    const refreshPosts = () => {
      if (document.visibilityState === 'visible') {
        loadPosts(pageRef.current, {
          showLoading: false,
        })
      }
    }

    const interval = window.setInterval(refreshPosts, 30000)

    window.addEventListener('focus', refreshPosts)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', refreshPosts)
    }
  }, [loadPosts])

  async function deletePost(post) {
    if (!window.confirm('Delete this post?')) return

    try {
      await postApi.remove(post.id)

      setPosts((current) =>
        current.filter((item) => item.id !== post.id)
      )

      setTotal((current) => Math.max(0, current - 1))

      await loadPosts(page)
    } catch (requestError) {
      setError(
        requestError.message || 'Unable to delete this post.'
      )
    }
  }

  return (
    <main className="min-h-screen bg-[#faf7f2]">

      {/* Main Container */}
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">

        {/* Header */}
        <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">

          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold text-[#493124] sm:text-3xl lg:text-4xl">
              Cafe Community
            </h1>

            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              Share café experiences and discover new places.
            </p>
          </div>

          <Link
            to={user ? '/community/create' : '/login'}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8b5e42] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#70472f] sm:w-auto sm:px-6 sm:text-base"
          >
            <Plus size={20} />
            Add Post
          </Link>

        </header>

        {/* Post Count */}
        <div className="mb-5 flex items-center justify-between sm:mb-6">
          <p className="text-sm text-[#493124] sm:text-base">
            <strong>{total}</strong>{' '}
            {total === 1 ? 'post' : 'posts'} found
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="py-20 text-center text-gray-500">
            Loading community posts...
          </div>
        ) : posts.length === 0 ? (

          /* Empty State */
          <div className="rounded-2xl border border-dashed border-[#ddc9b5] bg-white px-5 py-12 text-center sm:rounded-3xl sm:py-16">

            <h2 className="text-xl font-bold text-[#493124] sm:text-2xl">
              No Posts Yet
            </h2>

            <p className="mt-3 text-sm text-gray-500 sm:text-base">
              Be the first to share your café experience.
            </p>

            <Link
              to={user ? '/community/create' : '/login'}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#8b5e42] px-5 py-3 font-bold text-white transition hover:bg-[#70472f]"
            >
              <Plus size={18} />
              Create Post
            </Link>

          </div>
        ) : (

          <>
            {/* Responsive Grid */}
            <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:gap-7">

              {posts.map((post) => {
                const isOwner =
                  String(post.user_id) === String(user?.id)

                const canDelete =
                  isOwner || user?.role === 'admin'

                const purposes = post.purposes || []

                const previewTags = getPostPreviewTags(
                  purposes,
                  post.attraction_factors || []
                )

                const postImage =
                  post.image || post.images?.[0]

                return (
                  <article
                    key={post.id}
                    className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#eee1d5] bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:rounded-3xl"
                  >

                    {/* Image */}
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#eee4da]">

                      {postImage ? (
                        <img
                          src={mediaUrl(postImage)}
                          alt={
                            post.cafe_name ||
                            post.title ||
                            'Cafe'
                          }
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
                          No Image Uploaded
                        </div>
                      )}

                      {/* Category */}
                      {post.category && (
                        <span className="absolute left-3 top-3 max-w-[85%] truncate rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#79543c] shadow-sm sm:left-4 sm:top-4 sm:px-4">
                          {post.category}
                        </span>
                      )}

                    </div>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col p-4 sm:p-5 lg:p-6">

                      {/* Title and Rating */}
                      <div className="flex items-start justify-between gap-2">

                        <h2 className="min-w-0 break-words text-xl font-extrabold leading-snug text-[#493124] sm:text-xl lg:text-2xl">
                          {post.cafe?.name ||
                            post.cafe_name ||
                            post.title}
                        </h2>

                        {post.rating != null && (
                          <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-orange-600 sm:text-base">
                            <Star
                              size={17}
                              fill="currentColor"
                            />

                            {post.rating}
                          </span>
                        )}

                      </div>

                      {/* Location */}
                      {(post.cafe?.township || post.township) && (
                        <p className="mt-3 flex items-start gap-2 text-sm text-gray-500 sm:text-base">

                          <MapPin
                            size={17}
                            className="mt-0.5 shrink-0"
                          />

                          <span className="break-words">
                            {post.cafe?.township ||
                              post.township}
                          </span>

                        </p>
                      )}

                      {/* Description */}
                      <p className="mt-4 line-clamp-4 min-h-[6rem] break-words whitespace-pre-line text-sm leading-6 text-gray-600 sm:text-base sm:leading-7">
                        {post.body}
                      </p>

                      {/* Purposes */}
                      {purposes.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">

                          {purposes.map((purpose) => (
                            <span
                              key={purpose}
                              className="rounded-full bg-[#faf0e7] px-3 py-1.5 text-xs font-bold text-[#79543c]"
                            >
                              {purpose}
                            </span>
                          ))}

                        </div>
                      )}

                      {/* Attraction Factors */}
                      {previewTags.factors.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">

                          {previewTags.factors.map((factor) => (
                            <span
                              key={factor}
                              className="rounded-full bg-[#faf4ef] px-3 py-1.5 text-xs font-medium text-[#79543c]"
                            >
                              {factor}
                            </span>
                          ))}

                          {previewTags.remainingFactors > 0 && (
                            <span className="rounded-full bg-[#faf0e7] px-3 py-1.5 text-xs font-semibold text-[#79543c]">
                              +{previewTags.remainingFactors} more
                            </span>
                          )}

                        </div>
                      )}

                      {/* User and Date */}
                      <div className="mt-auto pt-5">

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4 text-xs text-gray-500 sm:text-sm">

                          <span className="flex min-w-0 items-center gap-2">
                            <User size={16} className="shrink-0" />

                            <span className="truncate">
                              {post.user?.name || 'CafeMate User'}
                            </span>
                          </span>

                          <span className="flex shrink-0 items-center gap-1">
                            <CalendarDays size={15} />

                            {formatDate(post.created_at)}
                          </span>

                        </div>

                        {/* View Details */}
                        <Link
                          to={`/community/post/${post.id}`}
                          className="mt-4 flex min-h-11 w-full items-center justify-center rounded-xl border border-[#79543c] px-4 py-3 text-sm font-bold text-[#79543c] transition hover:bg-[#79543c] hover:text-white sm:mt-5 sm:text-base"
                        >
                          View details
                        </Link>

                        {/* Delete */}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => deletePost(post)}
                            className="mt-2 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                            Delete Post
                          </button>
                        )}

                      </div>

                    </div>

                  </article>
                )
              })}

            </div>

            {/* Pagination */}
            {lastPage > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-4">

                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => loadPosts(page - 1)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="px-2 text-xs text-stone-600 sm:text-sm">
                  Page {page} of {lastPage}
                </span>

                <button
                  type="button"
                  disabled={page >= lastPage}
                  onClick={() => loadPosts(page + 1)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

              </div>
            )}

          </>
        )}

      </div>
    </main>
  )
}