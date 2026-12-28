-- Godina skupa: sve postojeće prijave pripadaju skupu iz 2026.
ALTER TABLE "EventRegistration"
ADD COLUMN "eventYear" INTEGER NOT NULL DEFAULT 2026;

CREATE INDEX "EventRegistration_eventYear_status_idx"
ON "EventRegistration"("eventYear", "status");
