const { json, getSessionMember } = require('../_db');
const { parseResumeUpload, UploadError } = require('../_resume-parse');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const member = await getSessionMember(req);
  if (!member) return json(res, 401, { error: 'Not signed in' });

  try {
    const result = await parseResumeUpload(req);
    return json(res, 200, { ok: true, data: result.data, meta: result.meta });
  } catch (err) {
    if (err instanceof UploadError) return json(res, err.status, { error: err.message });
    return json(res, 422, { error: 'Could not read that resume. Upload a text-based PDF or DOCX.' });
  }
};
