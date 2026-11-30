import { Heart, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { mediaUrl } from '../api/cafes'
import { getPostPreviewTags } from '../utils/postTags'

export default function ExploreCafeCard({
  cafe,
  posts = [],
  isFavourite,
  onToggleFavourite,
  onViewMap,
  showRating = false,
}) {
  // ===============================
  // COMMUNITY POST CARD
  // ===============================
  if (posts.length > 0) {
    return posts.map((post) => {
      const previewTags = getPostPreviewTags(
        post.purposes || [],
        post.attraction_factors || []
      )

      const image = post.image || post.images?.[0] || cafe.image

      return (
        <article
          key={`cafe-${cafe.id}-post-${post.id}`}
          className="flex min-w-0 h-full flex-col overflow-hidden rounded-2xl border border-coffee-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          {/* Image */}
          <Link
            to={`/community/post/${post.id}`}
            className="block"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-coffee-50 sm:aspect-[16/10]">
              {image ? (
                <img
                  src={mediaUrl(image)}
                  alt={cafe.name}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-coffee-500">
                  No image available
                </div>
              )}

              {post.category && (
                <span className="absolute bottom-3 left-3 max-w-[90%] truncate rounded-full bg-[#fbf6f2] px-3 py-1.5 text-xs font-bold text-coffee-800 sm:px-4 sm:py-2 sm:text-sm">
                  {post.category}
                </span>
              )}
            </div>

            {/* Card Content */}
            <div className="p-4 sm:p-5 lg:p-6">

              {/* Title and Rating */}
              <div className="flex items-start justify-between gap-2">
                <h2 className="min-w-0 break-words text-lg font-extrabold leading-snug text-coffee-900 sm:text-xl lg:text-2xl">
                  {cafe.name}
                </h2>

                {showRating && cafe.rating != null && (
                  <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-amber-600 sm:text-sm">
                    <Star size={15} fill="currentColor" />
                    {Number(cafe.rating).toFixed(1)}
                  </span>
                )}
              </div>

              {/* Township */}
              <p className="mt-2 break-words text-sm text-stone-500 sm:text-base">
                {post.cafe?.township || post.township || cafe.township}
              </p>

              {/* Post Description */}
              {post.body && (
                <p className="mt-3 line-clamp-4 whitespace-pre-line break-words text-sm leading-6 text-stone-700 sm:mt-4 sm:text-base sm:leading-7">
                  {post.body}
                </p>
              )}

              {/* Purpose Tags */}
              {previewTags.purposes.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                  {previewTags.purposes.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-coffee-50 px-3 py-1.5 text-xs font-bold text-coffee-700 sm:text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Attraction Factors */}
              {previewTags.factors.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
                  {previewTags.factors.map((factor) => (
                    <span
                      key={factor}
                      className="max-w-full break-words rounded-full border border-coffee-100 px-3 py-1.5 text-xs font-medium text-stone-600 sm:text-sm"
                    >
                      {factor}
                    </span>
                  ))}

                  {previewTags.remainingFactors > 0 && (
                    <span className="rounded-full bg-coffee-50 px-3 py-1.5 text-xs font-semibold text-coffee-700">
                      +{previewTags.remainingFactors} more
                    </span>
                  )}
                </div>
              )}

              {/* Author */}
              <p className="mt-4 break-words text-sm text-stone-500 sm:mt-5 sm:text-base">
                By @{String(post.user?.name || 'CafeMate User').replace(/^@/, '')}
              </p>
            </div>
          </Link>

          {/* Buttons */}
          <div className="mt-auto flex items-center gap-2 px-4 pb-4 sm:px-5 sm:pb-5 lg:px-6 lg:pb-6">

            {/* Favourite Button */}
            <button
              type="button"
              onClick={() => onToggleFavourite(cafe.id)}
              aria-label={isFavourite ? 'Remove favourite' : 'Add favourite'}
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-coffee-200 text-coffee-700 transition hover:bg-coffee-50 sm:size-11"
            >
              <Heart
                size={18}
                className={
                  isFavourite
                    ? 'fill-red-500 text-red-500'
                    : ''
                }
              />
            </button>

            {/* View Cafe Button */}
            <button
              type="button"
              onClick={() => onViewMap(cafe)}
              className="flex min-h-10 min-w-0 flex-1 items-center justify-center rounded-xl bg-coffee-700 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-coffee-800 sm:min-h-11 sm:px-4 sm:text-base"
            >
              View café
            </button>
          </div>
        </article>
      )
    })
  }

  // ===============================
  // NORMAL CAFE CARD
  // ===============================
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-coffee-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">

      {/* Image Section */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-coffee-50 sm:aspect-[16/10]">

        {cafe.image ? (
          <img
            src={mediaUrl(cafe.image)}
            alt={cafe.name}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-coffee-500">
            No image available
          </div>
        )}

        {/* Favourite Button */}
        <button
          type="button"
          onClick={() => onToggleFavourite(cafe.id)}
          aria-label={isFavourite ? 'Remove favourite' : 'Add favourite'}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white shadow-md transition hover:scale-105 sm:right-4 sm:top-4 sm:size-11"
        >
          <Heart
            size={19}
            className={
              isFavourite
                ? 'fill-red-500 text-red-500'
                : 'text-stone-600'
            }
          />
        </button>

        {/* Cafe Type */}
        {cafe.type && (
          <span className="absolute bottom-3 left-3 max-w-[85%] truncate rounded-full bg-white px-3 py-1.5 text-xs font-bold text-coffee-800 sm:px-4">
            {cafe.type}
          </span>
        )}
      </div>

      {/* Cafe Information */}
      <div className="flex flex-1 flex-col p-4 sm:p-5 lg:p-6">

        {/* Name and Rating */}
        <div className="flex items-start justify-between gap-2">

          <h2 className="min-w-0 break-words text-lg font-bold leading-snug text-coffee-900 sm:text-xl">
            {cafe.name}
          </h2>

          {cafe.rating !== null && cafe.rating !== undefined && (
            <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-amber-500 sm:text-sm">
              <Star
                size={15}
                className="fill-amber-500"
              />
              {cafe.rating}
            </span>
          )}
        </div>

        {/* Location */}
        <p className="mt-2 flex items-start gap-2 break-words text-sm text-stone-500 sm:text-base">
          <MapPin
            size={16}
            className="mt-0.5 shrink-0"
          />

          <span>
            {[...new Set([cafe.area, cafe.township].filter(Boolean))].join(', ')}
          </span>
        </p>

        {/* Address */}
        {cafe.address && (
          <p className="mt-2 break-words text-xs leading-5 text-stone-600 sm:text-sm sm:leading-6">
            {cafe.address}
          </p>
        )}

        {/* Description */}
        {cafe.description && (
          <p className="mt-3 line-clamp-3 break-words text-sm leading-6 text-stone-600 sm:mt-4">
            {cafe.description}
          </p>
        )}

        {/* Tags */}
        {cafe.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
            {cafe.tags.map((tag) => (
              <span
                key={tag}
                className="max-w-full break-words rounded-full bg-coffee-50 px-3 py-1.5 text-xs font-medium text-coffee-700"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Price */}
        {cafe.price && (
          <p className="mt-3 break-words font-bold text-coffee-800 sm:mt-4">
            {cafe.price}
          </p>
        )}

        {/* View Map Button */}
        <button
          type="button"
          onClick={() => onViewMap(cafe)}
          className="mt-auto flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-coffee-700 px-3 py-3 text-sm font-semibold text-white transition hover:bg-coffee-800 sm:mt-4 sm:px-4 sm:text-base"
        >
          <MapPin size={18} />
          View on Map
        </button>
      </div>
    </article>
  )
}