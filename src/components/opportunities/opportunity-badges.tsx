import { Badge } from "@/components/ui/badge";
import {
  OPPORTUNITY_SOURCE_TYPE_LABELS,
  OPPORTUNITY_TYPE_LABELS,
  getOpportunityVigency,
  getVerificationInfo,
  isOfficialSource,
} from "@/lib/domain/opportunities";
import type { OpportunityRow } from "@/types/database";

type OpportunityBadgeSource = Pick<
  OpportunityRow,
  "status" | "closes_at" | "is_verified" | "last_verified_at" | "opportunity_type" | "source_type"
>;

/**
 * Distingue visualmente el origen (oficial / terceros), el tipo, la
 * verificación editorial y la vigencia real por fecha de cierre.
 */
export function OpportunityBadges({
  opportunity,
  showType = true,
  showVerification = true,
  showVigency = true,
}: {
  opportunity: OpportunityBadgeSource;
  showType?: boolean;
  showVerification?: boolean;
  showVigency?: boolean;
}) {
  const vigency = getOpportunityVigency(opportunity);
  const verification = getVerificationInfo(opportunity);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {isOfficialSource(opportunity.source_type) ? (
        <Badge variant="default">Oficial</Badge>
      ) : (
        <Badge variant="accent">{OPPORTUNITY_SOURCE_TYPE_LABELS[opportunity.source_type]}</Badge>
      )}
      {showType ? <Badge variant="outline">{OPPORTUNITY_TYPE_LABELS[opportunity.opportunity_type]}</Badge> : null}
      {showVerification ? <Badge variant={verification.tone}>{verification.label}</Badge> : null}
      {showVigency ? <Badge variant={vigency.tone}>{vigency.label}</Badge> : null}
    </div>
  );
}
