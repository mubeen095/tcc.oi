const { json, getSessionMember } = require('./_db');

module.exports = async function (req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  const m = await getSessionMember(req);
  if (!m) return json(res, 401, { error: 'Not signed in' });
  return json(res, 200, {
    member: {
      id: m.id,
      name: m.name,
      email: m.email,
      role: m.role,
      phone: m.phone || null,
      phone_verified: Boolean(m.phone_verified_at),
      member_type: m.member_type,
      college: m.college,
      year_of_study: m.year_of_study,
      designation: m.designation,
      linkedin_url: m.linkedin_url,
    },
  });
};
