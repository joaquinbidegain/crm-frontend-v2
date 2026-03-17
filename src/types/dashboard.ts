/** Respuesta de /dashboard/sales */
export interface SalesDashboardDTO {
  totalRevenue: number
  totalOpportunities: number
  wonOpportunities: number
  lostOpportunities: number
  openOpportunities: number
  conversionRate: number
  averageDealSize: number
  revenueByStage: Array<{
    stageName: string
    amount: number
    count: number
  }>
  revenueByMonth: Array<{
    month: string
    amount: number
    count: number
  }>
}

/** Entrada de actividad por usuario (parte de TeamActivityDTO) */
export interface TeamMemberActivityDTO {
  userId: number
  userName: string
  callsCount: number
  emailsCount: number
  meetingsCount: number
  activitiesCount: number
  tasksCompleted: number
  opportunitiesCreated: number
}

/** Respuesta de /dashboard/team-activity */
export interface TeamActivityDTO {
  members: TeamMemberActivityDTO[]
  periodStart: string
  periodEnd: string
}

/** Conversión entre etapas */
export interface StageConversionDTO {
  fromStage: string
  toStage: string
  rate: number
  count: number
}

/** Respuesta de /dashboard/conversion-rates */
export interface ConversionRatesDTO {
  overallConversionRate: number
  stageConversions: StageConversionDTO[]
  averageDaysToClose: number
}

/** Vendedor destacado (parte de respuesta /dashboard/top-performers) */
export interface TopPerformerDTO {
  userId: number
  userName: string
  revenue: number
  dealsWon: number
  conversionRate: number
  activitiesCount: number
}

/** Respuesta de /dashboard/user-performance/:userId */
export interface UserPerformanceDTO {
  userId: number
  userName: string
  revenue: number
  dealsWon: number
  dealsLost: number
  openDeals: number
  conversionRate: number
  activitiesCount: number
  tasksCompleted: number
  averageDealSize: number
}

/** Empresa destacada (parte de respuesta /dashboard/top-companies) */
export interface TopCompanyDTO {
  companyId: number
  companyName: string
  totalRevenue: number
  dealsCount: number
  openDeals: number
}

/** Mes pronosticado (parte de ForecastDTO) */
export interface ForecastMonthDTO {
  month: string
  forecastedRevenue: number
  weightedRevenue: number
  opportunitiesCount: number
}

/** Respuesta de /dashboard/forecast */
export interface ForecastDTO {
  months: ForecastMonthDTO[]
  totalForecasted: number
  totalWeighted: number
}

/** Respuesta de /dashboard/overview */
export interface DashboardOverviewDTO {
  totalContacts: number
  totalCompanies: number
  totalOpportunities: number
  totalRevenue: number
  wonAmount: number
  openOpportunities: number
  activitiesThisWeek: number
  pendingTasks: number
  overdueTasksCount: number
}
