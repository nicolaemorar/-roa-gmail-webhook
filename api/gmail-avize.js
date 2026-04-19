import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const payload = req.body || {};

    const result = await sql`
      INSERT INTO email_avize_import (
        gmail_message_id,
        gmail_thread_id,
        expeditor,
        subiect,
        data_email,
        labels,
        gmail_label_primary,
        cod_judet,
        cod_autoritate,
        tip_aviz,
        cod_punct,
        numar_document,
        nume_uat_label,
        observatii,
        attachment_name,
        attachment_drive_url,
        raw_payload,
        status_matching,
        webhook_received_at
      )
      VALUES (
        ${payload.gmail_message_id ?? null},
        ${payload.gmail_thread_id ?? null},
        ${payload.expeditor ?? null},
        ${payload.subiect ?? null},
        ${payload.data_email ?? null},
        ${payload.labels ?? []},
        ${payload.gmail_label_primary ?? null},
        ${payload.cod_judet ?? null},
        ${payload.cod_autoritate ?? null},
        ${payload.tip_aviz ?? null},
        ${payload.cod_punct ?? null},
        ${payload.numar_document ?? null},
        ${payload.nume_uat_label ?? null},
        ${payload.observatii ?? null},
        ${payload.attachment_name ?? null},
        ${payload.attachment_drive_url ?? null},
        ${JSON.stringify(payload.raw_payload ?? {})}::jsonb,
        ${payload.status_matching ?? 'neidentificat'},
        NOW()
      )
      ON CONFLICT (gmail_message_id)
      DO UPDATE SET
        gmail_thread_id = EXCLUDED.gmail_thread_id,
        expeditor = EXCLUDED.expeditor,
        subiect = EXCLUDED.subiect,
        data_email = EXCLUDED.data_email,
        labels = EXCLUDED.labels,
        gmail_label_primary = EXCLUDED.gmail_label_primary,
        cod_judet = EXCLUDED.cod_judet,
        cod_autoritate = EXCLUDED.cod_autoritate,
        tip_aviz = EXCLUDED.tip_aviz,
        cod_punct = EXCLUDED.cod_punct,
        numar_document = EXCLUDED.numar_document,
        nume_uat_label = EXCLUDED.nume_uat_label,
        observatii = EXCLUDED.observatii,
        attachment_name = EXCLUDED.attachment_name,
        attachment_drive_url = EXCLUDED.attachment_drive_url,
        raw_payload = EXCLUDED.raw_payload,
        status_matching = EXCLUDED.status_matching,
        webhook_received_at = NOW()
      RETURNING id, gmail_message_id;
    `;

    return res.status(200).json({
      success: true,
      row: result[0] || null
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: String(error)
    });
  }
}
