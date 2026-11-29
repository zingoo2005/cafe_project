import { useEffect, useState } from 'react'
import { Coffee, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import FavouriteCafeCard from '../../components/FavouriteCafeCard'
import { favoriteApi } from '../../api/cafes'

function normalizeCafe(item) {
  const cafe = item.cafe || item

  const image =
    cafe.image ||
    cafe.image_url ||
    cafe.cover_image ||
    cafe.photo ||
    cafe.thumbnail ||
    cafe.images?.[0] ||
    cafe.photos?.[0] ||
    item.image ||
    item.image_url ||
    item.cover_image ||
    item.photo ||
    item.images?.[0] ||
    item.photos?.[0] ||
    null

  return {
    ...item,
    ...cafe,

    id: cafe.id ?? item.cafe_id ?? item.id,

    name: cafe.name || item.name || 'Unnamed Café',

    image,

    area:
      cafe.area ||
      cafe.township ||
      item.area ||
      item.township ||
      '',

    township:
      cafe.township ||
      cafe.area ||
      item.township ||
      item.area ||
      '',

    address:
      cafe.street_address ||
      cafe.address ||
      item.street_address ||
      item.address ||
      '',

    description:
      cafe.description ||
      item.description ||
      '',

    type:
      cafe.type ||
      cafe.category ||
      item.type ||
      item.category ||
      '',

    tags: Array.isArray(cafe.tags)
      ? cafe.tags
      : Array.isArray(item.tags)
        ? item.tags
        : [],

    latitude: cafe.latitude ?? item.latitude ?? null,

    longitude: cafe.longitude ?? item.longitude ?? null,

    lat: cafe.latitude == null
      ? null
      : Number(cafe.latitude),

    lng: cafe.longitude == null
      ? null
      : Number(cafe.longitude),

    rating: cafe.rating == null
      ? null
      : Number(cafe.rating),

    price:
      cafe.price ||
      cafe.price_range ||
      item.price ||
      '',
  }
}

export default function Favourites({
  user,
  favourites = [],
  onToggleFavourite = () => {},
}) {
  const [cafes, setCafes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)

  useEffect(() => {
    let cancelled = false

    async function loadFavorites() {
      try {
        setLoading(true)
        setError('')

        const result = await favoriteApi.list(page)

        // DEBUG: See actual Laravel response in browser console
        console.log('========== FAVOURITES API RESPONSE ==========')
        console.log(result)
        console.log('============================================')

        if (cancelled) return

        const favoritePage = result?.data

        const rawCafes = Array.isArray(favoritePage?.data)
          ? favoritePage.data
          : Array.isArray(favoritePage)
            ? favoritePage
            : Array.isArray(result?.data)
              ? result.data
              : []

        console.log('FAVOURITE CAFES:', rawCafes)

        const normalizedCafes = rawCafes.map(normalizeCafe)

        console.log('NORMALIZED FAVOURITE CAFES:', normalizedCafes)

        setCafes(normalizedCafes)

        setLastPage(
          favoritePage?.last_page ||
          result?.meta?.last_page ||
          1
        )
      } catch (err) {
        console.error('Favourites loading error:', err)

        if (!cancelled) {
          setError(
            err.message ||
            'Unable to load your favourite cafés. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    if (user) {
      loadFavorites()
    } else {
      setCafes([])
      setLoading(false)
    }

    return () => {
      cancelled = true
    }
  }, [page, user])

  // The API already returns favourite cafes.
  const saved = cafes

  return (
    <main className="mx-auto min-h-[55vh] w-[min(1180px,92%)] py-14 sm:py-20">

      {/* Header */}
      <p className="text-xs font-extrabold tracking-[0.18em] text-coffee-500 uppercase">
        Your saved places
      </p>

      <h1 className="mt-2 text-4xl font-black tracking-tight">
        Favourites
      </h1>

      <p className="mt-3 text-stone-600">
        Keep your best café ideas in one easy list.
      </p>

      {/* Loading */}
      {user && loading && (
        <p className="mt-8 text-center text-stone-500">
          Loading your favourites...
        </p>
      )}

      {/* Error */}
      {user && !loading && error && (
        <section className="mt-9 rounded-3xl border border-red-200 bg-red-50 px-6 py-12 text-center">

          <h2 className="text-xl font-extrabold text-red-700">
            Unable to load favourites
          </h2>

          <p className="mt-3 text-sm text-red-600">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setPage(1)}
            className="mt-5 rounded-xl bg-coffee-700 px-5 py-3 font-bold text-white hover:bg-coffee-900"
          >
            Try again
          </button>

        </section>
      )}

      {/* Login */}
      {!user && (
        <section className="mt-9 rounded-3xl border border-dashed border-coffee-300 bg-white px-6 py-16 text-center">

          <span className="inline-grid size-14 place-items-center rounded-full bg-coffee-50 text-coffee-700">
            <Heart size={24} />
          </span>

          <h2 className="mt-4 text-xl font-extrabold">
            Sign in to see your favourites
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-stone-600">
            Sign in to save cafés and keep your favourite places in one list.
          </p>

          <Link
            to="/login"
            className="mt-5 inline-flex rounded-xl bg-coffee-700 px-5 py-3 font-bold text-white hover:bg-coffee-900"
          >
            Sign in
          </Link>

        </section>
      )}

      {/* Favourite cafes */}
      {user && !loading && !error && (
        <>
          {saved.length > 0 ? (
            <>
              <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                {saved.map((cafe) => (
                  <FavouriteCafeCard
                    key={cafe.id}
                    cafe={cafe}
                    isFavourite={true}
                    onToggleFavourite={onToggleFavourite}
                  />
                ))}

              </div>

              {/* Pagination */}
              {lastPage > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">

                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-xl border border-stone-300 px-4 py-2 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="py-2 text-sm text-stone-600">
                    Page {page} of {lastPage}
                  </span>

                  <button
                    type="button"
                    disabled={page >= lastPage}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-xl border border-stone-300 px-4 py-2 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>

                </div>
              )}
            </>
          ) : (
            /* Empty state */
            <section className="mt-9 rounded-3xl border border-dashed border-coffee-300 bg-white px-6 py-16 text-center">

              <span className="inline-grid size-14 place-items-center rounded-full bg-coffee-50 text-coffee-700">
                <Heart size={24} />
              </span>

              <h2 className="mt-4 text-xl font-extrabold">
                No favourites yet
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-600">
                Tap the heart on any café card to save it here for later.
              </p>

              <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-coffee-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-coffee-900"
              >
                <Coffee size={16} />
                Discover cafés
              </Link>

            </section>
          )}
        </>
      )}

    </main>
  )
}