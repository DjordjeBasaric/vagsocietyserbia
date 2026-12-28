-- Telefon iz forme za prijavu; stare prijave ga nemaju, pa ostaje prazan.
ALTER TABLE "EventRegistration"
ADD COLUMN "phone" TEXT NOT NULL DEFAULT '';
