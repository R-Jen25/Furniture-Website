import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating = 0, reviewCount = 0, size = 20 }) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating - fullStars >= 0.5;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(
        <Star key={i} className={`${size}px w-${size} h-${size} fill-yellow-400 text-yellow-400`} />
      );
    } else if (i === fullStars && hasHalfStar) {
      stars.push(
        <div key={i} className="relative">
          <Star className={`${size}px w-${size} h-${size} text-walnut-300`} />
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: '50%' }}
          >
            <Star className={`${size}px w-${size} h-${size} fill-yellow-400 text-yellow-400`} />
          </div>
        </div>
      );
    } else {
      stars.push(
        <Star key={i} className={`${size}px w-${size} h-${size} text-walnut-300`} />
      );
    }
  }

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {stars}
      </div>
      {reviewCount > 0 && (
        <span className="text-sm text-walnut-500 ml-1">
          ({reviewCount})
        </span>
      )}
    </div>
  );
};

export default StarRating;