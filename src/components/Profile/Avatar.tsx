type Props = { name?: string; src?: string | null; size?: number };

export const Avatar = ({ name = '', src, size = 40 }: Props) => {
  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || '?';

  if (src) {
    return (
      <img
        src={src}
        alt=''
        style={{ width: size, height: size }}
        className='shrink-0 rounded-full object-cover'
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className='flex shrink-0 items-center justify-center rounded-full bg-lime-300 font-sans font-medium text-black'
    >
      {initials}
    </div>
  );
};
