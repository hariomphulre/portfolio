import { useState } from 'react';
import { profile } from '../data/portfolio';

type AvatarProps = {
  size?: 'hero' | 'small';
};

export function Avatar({ size = 'hero' }: AvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasPhoto = Boolean(profile.photoSrc) && !imageFailed;

  return (
    <div className={`avatar avatar--${size}`} role="img" aria-label={`${profile.name} profile image`}>
      {hasPhoto ? (
        <img
          src={profile.photoSrc}
          alt=""
          width={size === 'hero' ? 270 : 40}
          height={size === 'hero' ? 270 : 40}
          loading={size === 'hero' ? 'eager' : 'lazy'}
          fetchPriority={size === 'hero' ? 'high' : 'low'}
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{profile.initials}</span>
      )}
    </div>
  );
}
