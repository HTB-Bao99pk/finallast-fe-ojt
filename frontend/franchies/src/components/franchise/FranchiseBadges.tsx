const FRANCHISE_STATUS_CFG = {
  ACTIVE: { label: 'Active', cls: 'bg-green-100 text-green-700' },
  SUSPENDED: { label: 'Suspended', cls: 'bg-red-100 text-red-700' },
  PENDING: { label: 'Pending', cls: 'bg-yellow-100 text-yellow-700' },
  INACTIVE: { label: 'Inactive', cls: 'bg-gray-100 text-gray-600' },
};

const ONBOARDING_STATUS_CFG = {
  COMPLETE: { label: 'Complete', cls: 'bg-blue-100 text-blue-700' },
  IN_PROGRESS: { label: 'In Progress', cls: 'bg-amber-100 text-amber-700' },
  NOT_STARTED: { label: 'Not Started', cls: 'bg-gray-100 text-gray-500' },
};

export function getFranchiseStatusMeta(status, options = {}) {
  const { bordered = false } = options;
  const base = FRANCHISE_STATUS_CFG[status] || FRANCHISE_STATUS_CFG.ACTIVE;
  if (!bordered) return base;

  const borderMap = {
    ACTIVE: 'border-green-200',
    SUSPENDED: 'border-red-200',
    PENDING: 'border-yellow-200',
    INACTIVE: 'border-gray-200',
  };

  return {
    ...base,
    cls: `${base.cls} ${borderMap[status] || borderMap.ACTIVE}`,
  };
}

export function getOnboardingStatusMeta(status) {
  return ONBOARDING_STATUS_CFG[status] || ONBOARDING_STATUS_CFG.NOT_STARTED;
}

export function FranchiseStatusBadge({ status, className = '', bordered = false }) {
  const meta = getFranchiseStatusMeta(status, { bordered });
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${meta.cls} ${className}`}>
      {meta.label}
    </span>
  );
}

export function OnboardingStatusBadge({ status, className = '' }) {
  const meta = getOnboardingStatusMeta(status);
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${meta.cls} ${className}`}>
      {meta.label}
    </span>
  );
}
