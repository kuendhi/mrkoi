import { Head } from '@inertiajs/react'
import AdminLayout from '../../components/admin_layout.js'

type LogItem = {
  id: number
  adminEmail: string
  action: string
  entity: string
  entityId: number | null
  changes: string | null
  ip: string | null
  createdAt: string
}

export default function AdminActivityLogs({ logs }: { logs: LogItem[] }) {
  return (
    <AdminLayout activePath="/admin/activity-logs">
      <Head title="Log Aktivitas — Admin MR KOI" />
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 18 }}>Log Aktivitas Admin</h1>

      <div
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid #e4e4e7', color: '#71717a' }}>
              <th style={{ padding: '12px 10px' }}>Waktu</th>
              <th style={{ padding: '12px 10px' }}>Admin</th>
              <th style={{ padding: '12px 10px' }}>Aksi</th>
              <th style={{ padding: '12px 10px' }}>Entitas</th>
              <th style={{ padding: '12px 10px' }}>Perubahan</th>
              <th style={{ padding: '12px 10px' }}>IP</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} style={{ borderBottom: '1px solid #f4f4f5' }}>
                <td style={{ padding: '10px', color: '#71717a' }}>{l.createdAt}</td>
                <td style={{ padding: '10px' }}>{l.adminEmail}</td>
                <td style={{ padding: '10px', fontWeight: 700 }}>{l.action}</td>
                <td style={{ padding: '10px' }}>
                  {l.entity}
                  {l.entityId ? ` #${l.entityId}` : ''}
                </td>
                <td style={{ padding: '10px', fontFamily: 'monospace', fontSize: 12 }}>
                  {l.changes || '-'}
                </td>
                <td style={{ padding: '10px', color: '#71717a' }}>{l.ip || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
