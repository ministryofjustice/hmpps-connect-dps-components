import { type RequestHandler } from 'express'
import CaseLoadService from '../caseLoadService'

export default function retrieveCaseLoadData({
  logger = console,
  manageUsersApiConfig,
}: Parameters<typeof CaseLoadService.create>[0]): RequestHandler {
  const service = CaseLoadService.create({ logger, manageUsersApiConfig })
  return service.retrieveCaseLoadData()
}
