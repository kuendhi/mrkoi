import ActivityLog from '#models/activity_log'

export type AuditInput = {
  adminId: number | null
  action: string
  entity: string
  entityId?: number | null
  changes?: Record<string, unknown> | null
  ip?: string | null
}

export default class AuditService {
  async log(input: AuditInput) {
    await ActivityLog.create({
      adminId: input.adminId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId ?? null,
      changes: input.changes ? JSON.stringify(input.changes) : null,
      ip: input.ip ?? null,
    })
  }
}
