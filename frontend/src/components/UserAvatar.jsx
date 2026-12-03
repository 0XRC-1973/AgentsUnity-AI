export default function UserAvatar({ user, size = 42 }) {
  const apiRoot = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
  const initials = (user?.full_name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (user?.avatar_url) {
    return (
      <img
        src={`${apiRoot}${user.avatar_url}`}
        alt={user.full_name}
        className="rounded-circle object-fit-cover border border-info"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-dark bg-info"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials}
    </div>
  );
}