export interface PrisonCaseload {
  id: string
  name: string
  function: string
}

export interface UserCaseloadDetail {
  username: string
  active: boolean
  accountType: string
  activeCaseload?: PrisonCaseload
  caseloads: PrisonCaseload[]
}
