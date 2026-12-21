import { Head, useForm } from '@inertiajs/react'
import AdminLayout from '../../components/admin_layout.js'

export default function AdminSettings({ settings }: { settings: Record<string, string> }) {
  const form = useForm({
    whatsappNumber: settings.whatsapp_number ?? '6285646555212',
    siteTitle: settings.site_title ?? 'MR KOI Blitar',
    seoDescription: settings.seo_description ?? '',
    whatsappTemplate: settings.whatsapp_template ?? '',
  })

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '9px 11px',
    borderRadius: 8,
    border: '1px solid #d4d4d8',
    background: '#fff',
    fontSize: 13.5,
  }

  return (
    <AdminLayout activePath="/admin/settings">
      <Head title="Pengaturan Situs — Admin MR KOI" />
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 18 }}>Pengaturan Situs</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.post('/admin/settings')
        }}
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          padding: 22,
          maxWidth: 680,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
            Nomor WhatsApp Penjualan (format E.164, mis. 6285646555212)
          </label>
          <input
            type="text"
            value={form.data.whatsappNumber}
            onChange={(e) => form.setData('whatsappNumber', e.target.value)}
            style={inputStyle}
          />
          {form.errors.whatsappNumber && (
            <small style={{ color: '#dc2626' }}>{form.errors.whatsappNumber}</small>
          )}
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
            Judul Situs
          </label>
          <input
            type="text"
            value={form.data.siteTitle}
            onChange={(e) => form.setData('siteTitle', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
            Deskripsi SEO
          </label>
          <textarea
            rows={3}
            value={form.data.seoDescription}
            onChange={(e) => form.setData('seoDescription', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
            Template Pesan WhatsApp
          </label>
          <textarea
            rows={4}
            value={form.data.whatsappTemplate}
            onChange={(e) => form.setData('whatsappTemplate', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={form.processing}
            style={{
              background: '#dc2626',
              color: '#fff',
              padding: '10px 20px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            Simpan Pengaturan
          </button>
        </div>
      </form>
    </AdminLayout>
  )
}
