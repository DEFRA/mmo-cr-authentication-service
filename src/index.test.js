import process from 'node:process'

const mockLogger = vi.hoisted(() => ({ error: vi.fn() }))
vi.mock('#/common/helpers/start-server.js', () => ({
  startServer: vi.fn().mockResolvedValue({})
}))
vi.mock('#/common/helpers/logging/logger.js', () => ({
  createLogger: () => mockLogger
}))

describe('#index', () => {
  afterEach(() => {
    process.exitCode = undefined
  })

  test('Should log unhandled rejections and set a failing exit code', async () => {
    const before = process.listeners('unhandledRejection')
    await import('./index.js')
    const handler = process
      .listeners('unhandledRejection')
      .find((listener) => !before.includes(listener))
    const error = new Error('boom')

    try {
      handler(error)

      expect(mockLogger.error).toHaveBeenCalledWith(
        { err: expect.objectContaining({ message: 'boom' }) },
        expect.stringContaining(
          '[SERVICE-LIFECYCLE][PROCESS][unhandledRejection][FAILURE]'
        )
      )
      expect(process.exitCode).toBe(1)
    } finally {
      process.removeListener('unhandledRejection', handler)
    }
  })
})
