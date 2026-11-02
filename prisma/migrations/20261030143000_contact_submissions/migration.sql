CREATE TABLE "ContactSubmission" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "budget" TEXT,
    "overview" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactSubmission_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ContactSubmission_createdAt_idx" ON "ContactSubmission"("createdAt");

UPDATE "SiteCopy"
SET "value" = 'Form submitted successfully.'
WHERE "key" = 'contactSuccessTitle'
  AND "value" = 'Your project brief is ready.';

UPDATE "SiteCopy"
SET "value" = 'Your project details have been saved. Thank you for getting in touch.'
WHERE "key" = 'contactSuccessBeforeEmail'
  AND "value" = 'Form delivery will be connected when the backend is added. For now, email me directly at';

UPDATE "SiteCopy"
SET "value" = 'Your details are saved in the portfolio database and can be reviewed by the site administrator.'
WHERE "key" = 'contactFormDisclaimer'
  AND "value" = 'This form is a frontend preview and does not send or store your details yet.';
