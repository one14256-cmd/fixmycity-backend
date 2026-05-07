// یوازې اډمینانو ته اجازه ورکول
const adminOnly = (req, res, next) => {
  // که کارونکی لاګین دی او رول یې admin یا super_admin دی، نو اجازه یې ورکړه
  if (req.user && (req.user.role === 'admin' || req.user.role === 'super_admin')) {
    next();
  } else {
    res.status(403).json({ message: 'Admin access required' }); // منع شوی
  }
};

// یوازې سوپر اډمینانو ته اجازه ورکول
const superAdminOnly = (req, res, next) => {
  // که کارونکی لاګین دی او رول یې super_admin دی، نو اجازه یې ورکړه
  if (req.user && req.user.role === 'super_admin') {
    next();
  } else {
    res.status(403).json({ message: 'Super admin access required' }); // منع شوی
  }
};

module.exports = { adminOnly, superAdminOnly };