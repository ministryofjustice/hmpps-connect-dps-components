import type { RequestHandler } from 'express'
import type { ApiConfig } from '@ministryofjustice/hmpps-rest-client'
import type CaseLoad from './types/CaseLoad'
import type { ConnectDpsComponentLogger } from './types/ConnectDpsComponentLogger'
import { isPrisonUser } from './utils/utils'
import ManageUsersApiClient from './data/manageUsersApi/manageUsersApiClient'

export default class CaseLoadService {
  constructor(
    private readonly logger: ConnectDpsComponentLogger,
    private readonly manageUsersApiClient: ManageUsersApiClient,
  ) {}

  static create({
    logger = console,
    manageUsersApiConfig,
  }: {
    logger?: ConnectDpsComponentLogger
    manageUsersApiConfig: ApiConfig
  }) {
    return new CaseLoadService(logger, new ManageUsersApiClient(logger, manageUsersApiConfig))
  }

  retrieveCaseLoadData(): RequestHandler {
    return async (req, res, next) => {
      if (!req.session) throw new Error('User session required in order to cache case loads')
      if (!res.locals.user) this.logger.warn('No res.locals.user object defined to set case load data in')
      if (!res.locals.user?.token) this.logger.warn('No res.locals.user.token defined to request case load data with')
      if (!res.locals.user?.authSource) this.logger.warn('No user auth source found')

      if (isPrisonUser(res.locals.user) && res.locals.user.token) {
        try {
          // Update cache with values from res.feComponents.sharedData if present
          if (res.locals.feComponents && res.locals.feComponents.sharedData) {
            req.session.caseLoads = res.locals.feComponents.sharedData.caseLoads
            req.session.activeCaseLoad = res.locals.feComponents.sharedData.activeCaseLoad ?? undefined
            req.session.activeCaseLoadId = res.locals.feComponents.sharedData.activeCaseLoad?.caseLoadId
          }

          // If cache is empty, fetch data from Manage Users API
          if (!req.session.caseLoads) {
            this.logger.info(`Falling back to Manage Users API to retrieve case loads for: ${res.locals.user.username}`)
            const userCaseloadDetail = await this.manageUsersApiClient.getUserCaseloadDetail(res.locals.user.token)

            const caseLoads = userCaseloadDetail.caseloads.map<CaseLoad>(c => ({
              caseLoadId: c.id,
              description: c.name,
              type: 'INST',
              caseloadFunction: c.function,
              currentlyActive: c.id === userCaseloadDetail.activeCaseload?.id,
            }))
            const activeCaseLoad = (
              userCaseloadDetail.activeCaseload
                ? {
                    caseLoadId: userCaseloadDetail.activeCaseload.id,
                    description: userCaseloadDetail.activeCaseload.name,
                    type: 'INST',
                    caseloadFunction: userCaseloadDetail.activeCaseload.function,
                    currentlyActive: true,
                  }
                : null
            ) satisfies CaseLoad | null
            req.session.caseLoads = caseLoads
            req.session.activeCaseLoad = activeCaseLoad
            req.session.activeCaseLoadId = activeCaseLoad?.caseLoadId
          }

          // Populate res.locals.user with values from cache
          res.locals.user.caseLoads = req.session.caseLoads
          res.locals.user.activeCaseLoad = req.session.activeCaseLoad
          res.locals.user.activeCaseLoadId = req.session.activeCaseLoadId
        } catch (error) {
          this.logger.error(error, `Failed to retrieve case loads for: ${res.locals.user.username}`)
          return next(error)
        }
      }

      return next()
    }
  }
}
