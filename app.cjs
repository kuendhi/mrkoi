import('./bin/server.js').catch((error) => {
  console.error('Failed to start AdonisJS server:', error)
  process.exit(1)
})
