export const colors = {
  primary: '#013d31', primaryDark: '#012b23', primarySoft: '#dcf3e8',   // GRUUTO dark green
  secondary: '#01a36a', secondarySoft: '#dcf3e8',                       // GRUUTO green
  accent: '#fc7203', accentSoft: '#ffe9d6',                             // GRUUTO orange
  bg: '#f5f8f6', surface: '#ffffff', border: '#e1e8e4', text: '#0f172a', muted: '#64748b',
  success: '#01a36a', successSoft: '#dcf3e8', warning: '#b45309', warningSoft: '#fef3c7',
  danger: '#b91c1c', dangerSoft: '#fee2e2', info: '#0e7490', infoSoft: '#cffafe', neutral: '#475569', neutralSoft: '#e2e8f0',
};
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };
export const spacing = (n: number) => n * 4;

export const statusTone: Record<string, { bg: string; fg: string }> = {
  pending: { bg: colors.warningSoft, fg: colors.warning }, partially_assigned: { bg: colors.warningSoft, fg: colors.warning },
  confirmed: { bg: colors.primarySoft, fg: colors.primary }, in_progress: { bg: colors.infoSoft, fg: colors.info },
  completed: { bg: colors.successSoft, fg: colors.success }, cancelled: { bg: colors.dangerSoft, fg: colors.danger },
  offered: { bg: colors.warningSoft, fg: colors.warning }, accepted: { bg: colors.primarySoft, fg: colors.primary },
  rejected: { bg: colors.dangerSoft, fg: colors.danger }, expired: { bg: colors.neutralSoft, fg: colors.neutral },
  replaced: { bg: colors.neutralSoft, fg: colors.neutral }, checked_in: { bg: colors.infoSoft, fg: colors.info },
  paid: { bg: colors.successSoft, fg: colors.success }, unpaid: { bg: colors.warningSoft, fg: colors.warning },
  waived: { bg: colors.neutralSoft, fg: colors.neutral }, refunded: { bg: colors.infoSoft, fg: colors.info },
  open: { bg: colors.warningSoft, fg: colors.warning }, in_review: { bg: colors.infoSoft, fg: colors.info },
  resolved: { bg: colors.successSoft, fg: colors.success }, verified: { bg: colors.successSoft, fg: colors.success },
  succeeded: { bg: colors.successSoft, fg: colors.success },
  contacted: { bg: colors.infoSoft, fg: colors.info }, approved: { bg: colors.primarySoft, fg: colors.primary },
  training_scheduled: { bg: colors.accentSoft, fg: '#b24e00' }, training_completed: { bg: colors.successSoft, fg: colors.success }, failed: { bg: colors.dangerSoft, fg: colors.danger }, created: { bg: colors.warningSoft, fg: colors.warning },
};
