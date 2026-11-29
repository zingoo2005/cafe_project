import { useState } from 'react'
import { Heart, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { mediaUrl } from '../api/cafes'

function getImageSource(cafe) {
  const candidates = [
    cafe.image,
    cafe.image_url,
    cafe.cover_image,
    cafe.photo,
    cafe.thumbnail,
    cafe.images?.[0],
    cafe.photos?.[0],
  ]

  for (const item of candidates) {
    if (!item) continue

    if (typeof item === 'string') {
      return item
    }

    if (typeof item === 'object') {
      const source =
        item.url ||
        item.path ||
        item.image ||
        item.image_url ||
        item.src

      if (source) return source
    }
  }

  return null
}

export default function FavouriteCafeCard({
  cafe,
  isFavourite = true,
  onToggleFavourite = () => {},
}) {
  const [imageFailed, setImageFailed] = useState(false)

  if (!cafe) return null

  const image = getImageSource(cafe)

  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border border-coffee-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

      {/* Cafe Image */}
      <div className="relative h-52 bg-coffee-50">
        {image && !imageFailed ? (
          <img
            src={mediaUrl(image)}
            alt={cafe.name || 'Café'}
            loading="lazy"
            className="h-full w-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="text-sm text-coffee-500">
              No image available
            </span>
          </div>
        )}

        {/* Favourite Button */}
        <button
          type="button"
          onClick={() => onToggleFavourite(cafe.id)}
          aria-label={
            isFavourite
              ? 'Remove from favourites'
              : 'Add to favourites'
          }
          className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-coffee-700 text-white shadow-md transition hover:scale-105 hover:bg-coffee-800"
        >
          <Heart
            size={21}
            className={
              isFavourite
                ? 'fill-white text-white'
                : 'text-white'
            }
          />
        </button>

        {/* Cafe Type */}
        {cafe.type && (
          <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-coffee-800 shadow-sm">
            {cafe.type}
          </span>
        )}
      </div>

      {/* Cafe Information */}
      <div className="p-5">

        {/* Name and Rating */}
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-extrabold text-coffee-900">
            {cafe.name || 'Unnamed Café'}
          </h2>

          {cafe.rating != null && (
            <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-amber-500">
              <Star
                size={16}
                className="fill-amber-500"
              />
              {Number(cafe.rating).toFixed(1)}
            </span>
          )}
        </div>

        {/* Township */}
        {(cafe.area || cafe.township) && (
          <p className="mt-3 flex items-center gap-2 text-sm text-stone-500">
            <MapPin size={16} className="shrink-0" />

            {[...new Set(
              [cafe.area, cafe.township].filter(Boolean)
            )].join(', ')}
          </p>
        )}

        {/* Address */}
        {(cafe.address || cafe.street_address) && (
          <p className="mt-2 pl-6 text-sm leading-6 text-stone-600">
            {cafe.address || cafe.street_address}
          </p>
        )}

        {/* Description */}
        {cafe.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-stone-600">
            {cafe.description}
          </p>
        )}

        {/* Tags */}
        {Array.isArray(cafe.tags) && cafe.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {cafe.tags.map((tag, index) => {
              const tagName =
                typeof tag === 'object'
                  ? tag.name || tag.label
                  : tag

              if (!tagName) return null

              return (
                <span
                  key={`${tagName}-${index}`}
                  className="rounded-full bg-coffee-50 px-3 py-1 text-xs font-medium text-coffee-700"
                >
                  {tagName}
                </span>
              )
            })}
          </div>
        )}

        {/* Price */}
        {cafe.price && (
          <p className="mt-4 font-bold text-coffee-800">
            {cafe.price}
          </p>
        )}

        {/* View Details */}
        <Link
          to={`/cafes/${cafe.id}`}
          className="mt-5 flex min-h-12 w-full items-center justify-center rounded-xl border border-coffee-600 px-4 py-3 font-bold text-coffee-700 transition hover:bg-coffee-700 hover:text-white"
        >
          View details
        </Link>

      </div>
    </article>
  )
}