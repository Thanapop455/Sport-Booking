export const getRequestMetadata = (req) => ({
  ipAddress: req.ip ?? null,
  userAgent: req.get('user-agent') ?? null,
})
