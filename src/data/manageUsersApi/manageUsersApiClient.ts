import { ApiConfig, asUser, RestClient } from '@ministryofjustice/hmpps-rest-client'
import { ConnectDpsComponentLogger } from '../../types/ConnectDpsComponentLogger'
import { UserCaseloadDetail } from '../../types/UserCaseLoadDetail'

export default class ManageUsersApiClient extends RestClient {
  constructor(logger: ConnectDpsComponentLogger, config: ApiConfig) {
    super('Manage Users API Client', config, logger)
  }

  async getUserCaseloadDetail(userToken: string): Promise<UserCaseloadDetail> {
    return this.get({ path: '/users/me/caseloads' }, asUser(userToken))
  }
}
