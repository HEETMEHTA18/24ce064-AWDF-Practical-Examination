export function requestLogger(req, res, next) {
  const started = process.hrtime.bigint();
  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - started) / 1e6;
    console.log(`[METHOD] ${req.method} [PATH] ${req.originalUrl} [STATUS] ${res.statusCode} [RESPONSE-TIME] ${elapsedMs.toFixed(2)} ms`);
  });
  next();
}
