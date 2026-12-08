export default interface CaseLoad {
  caseLoadId: string
  description: string
  /** @deprecated Not provided by Manage Users API so always hard-coded to `'INST'` for backwards compatibility */
  type: string
  caseloadFunction: string
  currentlyActive: boolean
}
