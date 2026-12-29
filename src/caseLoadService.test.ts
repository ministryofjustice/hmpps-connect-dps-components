import { Request, Response } from 'express'
import { PrisonUser } from './types/HmppsUser'
import CaseLoadService from './caseLoadService'
import ManageUsersApiClient from './data/manageUsersApi/manageUsersApiClient'
import CaseLoad from './types/CaseLoad'
import { UserCaseloadDetail } from './types/UserCaseLoadDetail'
import { ConnectDpsComponentLogger } from './types/ConnectDpsComponentLogger'

describe('retrieveCaseLoadData', () => {
  let req: Request
  let res: Response
  let manageUsersApiClientMock: ManageUsersApiClient
  let caseLoadService: CaseLoadService
  let loggerMock: ConnectDpsComponentLogger

  const next = jest.fn()

  const prisonUser = { token: 'token', authSource: 'nomis' } as PrisonUser

  const activeCaseLoadId = 'KMI'

  const activeCaseLoad: CaseLoad = {
    caseLoadId: activeCaseLoadId,
    description: 'Kirkham (HMP)',
    type: 'INST',
    caseloadFunction: 'GENERAL',
    currentlyActive: true,
  }

  const caseLoads: CaseLoad[] = [
    activeCaseLoad,
    {
      caseLoadId: 'LEI',
      description: 'Leeds (HMP)',
      type: 'INST',
      caseloadFunction: 'GENERAL',
      currentlyActive: false,
    },
  ]

  const userCaseloadDetail: UserCaseloadDetail = {
    username: 'user1',
    active: true,
    accountType: 'GENERAL',
    activeCaseload: {
      id: activeCaseLoadId,
      name: 'Kirkham (HMP)',
      function: 'GENERAL',
    },
    caseloads: [
      {
        id: activeCaseLoadId,
        name: 'Kirkham (HMP)',
        function: 'GENERAL',
      },
      {
        id: 'LEI',
        name: 'Leeds (HMP)',
        function: 'GENERAL',
      },
    ],
  }

  beforeEach(() => {
    jest.resetAllMocks()

    loggerMock = {
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    } as unknown as ConnectDpsComponentLogger

    manageUsersApiClientMock = {
      getUserCaseloadDetail: jest.fn(),
    } as unknown as ManageUsersApiClient

    caseLoadService = new CaseLoadService(loggerMock, manageUsersApiClientMock)
  })

  it('Should use shared data from feComponents and refresh the cache', async () => {
    req = { session: {} } as Request
    res = {
      locals: {
        user: prisonUser,
        feComponents: {
          sharedData: {
            caseLoads,
            activeCaseLoad,
          },
        },
      },
    } as unknown as Response

    await caseLoadService.retrieveCaseLoadData()(req, res, next)

    const localsUser = res.locals.user as PrisonUser
    expect(localsUser.caseLoads).toEqual(caseLoads)
    expect(localsUser.activeCaseLoad).toEqual(activeCaseLoad)
    expect(localsUser.activeCaseLoadId).toEqual(activeCaseLoadId)

    expect(req.session?.caseLoads).toEqual(caseLoads)
    expect(req.session?.activeCaseLoad).toEqual(activeCaseLoad)
    expect(req.session?.activeCaseLoadId).toEqual(activeCaseLoadId)

    expect(manageUsersApiClientMock.getUserCaseloadDetail).not.toHaveBeenCalled()
  })

  it('Should handle no activeCaseLoad', async () => {
    req = { session: {} } as Request
    res = {
      locals: {
        user: prisonUser,
        feComponents: {
          sharedData: {
            caseLoads,
          },
        },
      },
    } as unknown as Response

    await caseLoadService.retrieveCaseLoadData()(req, res, next)

    const localsUser = res.locals.user as PrisonUser
    expect(localsUser.caseLoads).toEqual(caseLoads)
    expect(localsUser.activeCaseLoad).toBeUndefined()
    expect(localsUser.activeCaseLoadId).toBeUndefined()

    expect(req.session?.caseLoads).toEqual(caseLoads)
    expect(req.session?.activeCaseLoad).toBeUndefined()
    expect(req.session?.activeCaseLoadId).toBeUndefined()

    expect(manageUsersApiClientMock.getUserCaseloadDetail).not.toHaveBeenCalled()
  })

  it('Should use cached data where feComponents.sharedData is not available', async () => {
    req = { session: { caseLoads, activeCaseLoad, activeCaseLoadId } } as Request
    res = {
      locals: {
        user: prisonUser,
      },
    } as unknown as Response

    await caseLoadService.retrieveCaseLoadData()(req, res, next)

    const localsUser = res.locals.user as PrisonUser
    expect(localsUser.caseLoads).toEqual(caseLoads)
    expect(localsUser.activeCaseLoad).toEqual(activeCaseLoad)
    expect(localsUser.activeCaseLoadId).toEqual(activeCaseLoadId)

    expect(manageUsersApiClientMock.getUserCaseloadDetail).not.toHaveBeenCalled()
  })

  it('Should call Manage Users API when there is no cached data available', async () => {
    req = { session: {} } as Request
    res = { locals: { user: prisonUser } } as unknown as Response

    manageUsersApiClientMock.getUserCaseloadDetail = jest.fn(async () => userCaseloadDetail)

    await caseLoadService.retrieveCaseLoadData()(req, res, next)

    const localsUser = res.locals.user as PrisonUser
    expect(localsUser.caseLoads).toEqual(caseLoads)
    expect(localsUser.activeCaseLoad).toEqual(activeCaseLoad)
    expect(localsUser.activeCaseLoadId).toEqual(activeCaseLoadId)

    expect(req.session?.caseLoads).toEqual(caseLoads)
    expect(req.session?.activeCaseLoad).toEqual(activeCaseLoad)
    expect(req.session?.activeCaseLoadId).toEqual(activeCaseLoadId)

    expect(manageUsersApiClientMock.getUserCaseloadDetail).toHaveBeenCalledWith(prisonUser.token)
  })

  it('Should propagate error from Manage Users API client', async () => {
    req = { session: {} } as Request
    res = { locals: { user: prisonUser } } as unknown as Response

    const error = new Error('Error')

    manageUsersApiClientMock.getUserCaseloadDetail = jest.fn().mockRejectedValue(error)

    await caseLoadService.retrieveCaseLoadData()(req, res, next)

    expect(next).toHaveBeenCalledWith(error)
  })

  it('Should do nothing if user is not a prison user', async () => {
    req = { session: {} } as Request
    res = { locals: { user: { authSource: 'external' } } } as unknown as Response

    await caseLoadService.retrieveCaseLoadData()(req, res, next)

    expect(manageUsersApiClientMock.getUserCaseloadDetail).not.toHaveBeenCalled()
  })

  it('Should throw an error if user session is not available', async () => {
    req = {} as Request
    res = { locals: { user: prisonUser } } as unknown as Response

    await expect(caseLoadService.retrieveCaseLoadData()(req, res, next)).rejects.toThrow(
      'User session required in order to cache case loads',
    )
  })
})
