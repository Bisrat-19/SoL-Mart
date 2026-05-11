/**
 * Map DB user (Prisma) to API response shape. Excludes passwordHash.
 */
function toUserResponse(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    username: row.username,
    role: row.role,
    status: row.status,
    displayName: row.displayName ?? undefined,
    email: row.email ?? undefined,
    phone: row.phone ?? undefined,
  };
}

const userSelect = {
  id: true,
  username: true,
  role: true,
  status: true,
  displayName: true,
  email: true,
  phone: true,
};

module.exports = { toUserResponse, userSelect };
