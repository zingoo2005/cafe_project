import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import ExploreCafeCard from '../../components/ExploreCafeCard'
import { getCafes, postApi } from '../../api/cafes'
import { groupCommunityPostsByCafe } from '../../utils/communityPosts'

export default function TopPicks({
  favourites = [],
  onToggleFavourite = () => {},
}) {
  const navigate = useNavigate()

  const [topCafes, setTopCafes] = useState([])
  const [communityPostsByCafe, setCommunityPostsByCafe] = useState(new Map())

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [postsError, setPostsError] = useState('')

  useEffect(() => {
    async function loadTopCafes() {
      try {
        setLoading(true)
        setError('')

        const result = await getCafes(1, 30)

        const formattedCafes = (result.data || []).map((cafe) => ({
          ...cafe,
          area: cafe.area || cafe.township || '',
          address: cafe.street_address || '',
          tags: cafe.tags || [],
          lat: cafe.latitude,
          lng: cafe.longitude,
        }))

        const sortedCafes = [...formattedCafes].sort(
          (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
        )

        let page = 1
        let lastPage = 1
        const posts = []

        try {
          do {
            const response = await postApi.list(page)
            const paginator = response.data

            posts.push(...(paginator?.data || []))

            lastPage = paginator?.last_page || page
            page += 1
          } while (page <= lastPage)

          setPostsError('')

          setCommunityPostsByCafe(
            groupCommunityPostsByCafe(sortedCafes, posts)
          )
        } catch (postsRequestError) {
          console.error(
            'Top Picks community post loading error:',
            postsRequestError
          )

          setPostsError('Unable to load community post details.')
          setCommunityPostsByCafe(new Map())
        }

        setTopCafes(sortedCafes)
      } catch (err) {
        console.error('Top Picks loading error:', err)
        setError('Unable to load top cafés. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadTopCafes()
  }, [])

  function handleViewMap(cafe) {
    navigate('/map', {
      state: {
        selectedCafe: cafe,
      },
    })
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#faf7f2]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">

        {/* Header */}
        <header className="mb-6 sm:mb-8">
          <h1 className="text-2xl font-black text-coffee-900 sm:text-3xl lg:text-4xl">
            Top Picks
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600 sm:text-base">
            Discover approved cafés ranked by their ratings.
          </p>
        </header>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-[250px] items-center justify-center">
            <p className="text-center text-sm text-stone-500 sm:text-base">
              Loading top cafés...
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-600 sm:p-5 sm:text-base">
            {error}
          </div>
        )}

        {/* Main Content */}
        {!loading && !error && (
          <>
            {/* Responsive Grid */}
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:gap-7">

              {topCafes.map((cafe) => (
                <ExploreCafeCard
                  key={cafe.id}
                  cafe={cafe}
                  posts={communityPostsByCafe.get(cafe.id) || []}
                  isFavourite={favourites.some(
                    (id) => String(id) === String(cafe.id)
                  )}
                  onToggleFavourite={onToggleFavourite}
                  onViewMap={handleViewMap}
                  showRating
                />
              ))}

            </div>

            {/* Community Posts Error */}
            {postsError && (
              <div
                role="alert"
                className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700 sm:text-base"
              >
                {postsError}
              </div>
            )}

            {/* Empty State */}
            {topCafes.length === 0 && (
              <section className="mt-8 rounded-2xl border border-dashed border-coffee-200 bg-white px-5 py-12 text-center sm:rounded-3xl sm:px-8 sm:py-16">
                <h2 className="text-xl font-bold text-coffee-900 sm:text-2xl">
                  No Top Cafés Yet
                </h2>

                <p className="mt-3 text-sm text-stone-500 sm:text-base">
                  No approved cafés are available at the moment.
                </p>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  )
}