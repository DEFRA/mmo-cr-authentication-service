import hapi from '@hapi/hapi'

describe('#startServer', () => {
  let createServerSpy
  let hapiServerSpy
  let startServerImport
  let createServerImport

  beforeAll(async () => {
    vi.stubEnv('PORT', '3098')
    createServerImport = await import('#/server.js')
    startServerImport = await import('./start-server.js')

    createServerSpy = vi.spyOn(createServerImport, 'createServer')
    hapiServerSpy = vi.spyOn(hapi, 'server')
  })

  afterAll(() => {
    vi.resetAllMocks()
  })

  describe('When server starts', () => {
    test('Should start up server as expected', async () => {
      const server = await startServerImport.startServer()

      expect(createServerSpy).toHaveBeenCalled()
      expect(hapiServerSpy).toHaveBeenCalled()
      await server.stop({ timeout: 0 })
    })
  })

  describe('When server start fails', () => {
    test('Should log failed startup message', async () => {
      createServerSpy.mockRejectedValueOnce(new Error('Server failed to start'))

      await expect(startServerImport.startServer()).rejects.toThrow(
        'Server failed to start'
      )
    })

    test('Should log the failure and rethrow the same error when start rejects', async () => {
      const error = new Error('start failed')
      const logger = { error: vi.fn(), info: vi.fn() }
      createServerSpy.mockResolvedValueOnce({
        start: vi.fn().mockRejectedValue(error),
        logger
      })

      await expect(startServerImport.startServer()).rejects.toBe(error)
      expect(logger.error).toHaveBeenCalledWith(
        { err: expect.objectContaining({ message: 'start failed' }) },
        expect.stringContaining(
          '[SERVICE-LIFECYCLE][SERVER][startServer][FAILURE]'
        )
      )
    })
  })
})
